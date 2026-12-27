-- Editing products by their seller: saving at once, publishing, photos.
--
--   * public.save_product() writes a product with its materials and variants, or nothing.
--   * is_published changes only through public.set_product_published(), which checks that the
--     product is complete.
--   * Triggers keep a published product complete, whichever way a client writes. They refuse only
--     the loss of a detail, so older incomplete products stay published and can be edited.

-- ---------------------------------------------------------------------------
-- Saving. SECURITY INVOKER: grants and RLS of the caller apply to every table.
-- ---------------------------------------------------------------------------
-- p_variants: [{"value": "S", "stock": 2}, ...] in their order. A product without an option has
-- one variant whose value is null. Without p_product_id a new draft is created.
create function public.save_product(
  p_title text,
  p_variants jsonb,
  p_materials text[],
  p_product_id uuid default null,
  p_description text default null,
  p_price_czk integer default null,
  p_category_slug text default null,
  p_subcategory_slug text default null,
  p_dimensions text default null,
  p_option_name text default null
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_seller uuid;
begin
  if jsonb_typeof(p_variants) is distinct from 'array'
    or jsonb_array_length(p_variants) not between 1 and 30
  then
    raise exception 'a product needs 1 to 30 variants' using errcode = '22023';
  end if;

  if p_option_name is null then
    if jsonb_array_length(p_variants) <> 1 or p_variants -> 0 ->> 'value' is not null then
      raise exception 'a product without an option has one variant without a value'
        using errcode = '22023';
    end if;
  elsif exists (select 1 from jsonb_array_elements(p_variants) v where v ->> 'value' is null)
    or (select count(distinct v ->> 'value') from jsonb_array_elements(p_variants) v)
      <> jsonb_array_length(p_variants)
  then
    raise exception 'values of an option must be given and different' using errcode = '22023';
  end if;

  if p_product_id is null then
    select s.id into v_seller
    from public.seller_profiles s
    where s.owner_id = (select auth.uid()) and s.status = 'approved';
    if v_seller is null then
      raise exception 'not an approved seller' using errcode = '42501';
    end if;

    insert into public.products
      (seller_id, title, description, price_czk, category_slug, subcategory_slug,
       dimensions, option_name)
    values
      (v_seller, p_title, p_description, p_price_czk, p_category_slug, p_subcategory_slug,
       p_dimensions, p_option_name)
    returning id into v_id;
  else
    update public.products
    set title = p_title,
        description = p_description,
        price_czk = p_price_czk,
        category_slug = p_category_slug,
        subcategory_slug = p_subcategory_slug,
        dimensions = p_dimensions,
        option_name = p_option_name
    where id = p_product_id
    returning id into v_id;
    -- RLS hides products of others, and all products from a suspended seller.
    if v_id is null then
      raise exception 'product not found' using errcode = 'P0002';
    end if;
  end if;

  -- New rows first, then the old ones go: a published product is never without them.
  insert into public.product_materials (product_id, material_slug)
  select v_id, m.slug
  from (select distinct unnest(p_materials) as slug) m
  on conflict do nothing;

  delete from public.product_materials
  where product_id = v_id and material_slug <> all (coalesce(p_materials, '{}'));

  insert into public.product_variants (product_id, value, stock, sort_order)
  select v_id, v.item ->> 'value', (v.item ->> 'stock')::integer, v.position
  from jsonb_array_elements(p_variants) with ordinality as v(item, position)
  on conflict (product_id, value)
    do update set stock = excluded.stock, sort_order = excluded.sort_order;

  delete from public.product_variants old
  where old.product_id = v_id
    and not exists (
      select 1 from jsonb_array_elements(p_variants) v
      where v ->> 'value' is not distinct from old.value
    );

  return v_id;
end;
$$;

revoke all on function public.save_product(
  text, jsonb, text[], uuid, text, integer, text, text, text, text
) from public, anon, authenticated;
grant execute on function public.save_product(
  text, jsonb, text[], uuid, text, integer, text, text, text, text
) to authenticated;

-- ---------------------------------------------------------------------------
-- Publishing
-- ---------------------------------------------------------------------------
revoke insert (is_published), update (is_published) on public.products from authenticated;

-- SECURITY DEFINER, because nobody else may change is_published. It checks the owner itself.
create function public.set_product_published(p_product_id uuid, p_published boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products;
  v_missing text[];
begin
  -- The lock makes a simultaneous removal of a photo wait, see the triggers below.
  select * into v_product from public.products where id = p_product_id for no key update;
  if not found or not public.owns_approved_seller(v_product.seller_id) then
    raise exception 'product not found' using errcode = 'P0002';
  end if;

  if p_published is null then
    raise exception 'p_published is required' using errcode = '22023';
  end if;

  if p_published and not v_product.is_published then
    v_missing := array_remove(array[
      case when nullif(btrim(v_product.description), '') is null then 'description' end,
      case when v_product.price_czk is null then 'price' end,
      case when v_product.subcategory_slug is null then 'subcategory' end,
      case when nullif(btrim(v_product.dimensions), '') is null then 'dimensions' end,
      case when not exists (
        select 1 from public.product_materials where product_id = p_product_id
      ) then 'materials' end,
      case when not exists (
        select 1 from public.product_variants where product_id = p_product_id
      ) then 'variants' end,
      case when not exists (
        select 1 from public.product_images where product_id = p_product_id
      ) then 'images' end
    ], null);
    if v_missing <> '{}' then
      raise exception 'the product is not complete'
        using errcode = '23514', detail = array_to_string(v_missing, ',');
    end if;
  end if;

  update public.products
  set is_published = p_published
  where id = p_product_id and is_published <> p_published;
end;
$$;

revoke all on function public.set_product_published(uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.set_product_published(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- A published product stays complete. Price, subcategory and dimensions are already kept by
-- products_published_complete_check.
-- ---------------------------------------------------------------------------
create function public.keep_published_description()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'a published product needs a description' using errcode = '23514';
end;
$$;

create trigger products_keep_published_description
  before update on public.products
  for each row when (
    new.is_published
    and nullif(btrim(new.description), '') is null
    and nullif(btrim(old.description), '') is not null
  )
  execute function public.keep_published_description();

-- Shared by materials, variants and photos. SECURITY DEFINER to lock the product: of two
-- simultaneous removals the second one waits and then sees that nothing would be left.
create function public.keep_last_published_detail()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_published boolean;
  v_exists boolean;
begin
  -- Not found when the whole product is being deleted.
  select is_published into v_published
  from public.products where id = old.product_id for no key update;

  if v_published then
    execute format('select exists (select 1 from public.%I where product_id = $1)', tg_table_name)
      into v_exists using old.product_id;
    if not v_exists then
      raise exception 'a published product needs %', tg_table_name using errcode = '23514';
    end if;
  end if;
  return null;
end;
$$;

create trigger product_materials_keep_last
  after delete on public.product_materials
  for each row execute function public.keep_last_published_detail();
create trigger product_variants_keep_last
  after delete on public.product_variants
  for each row execute function public.keep_last_published_detail();
create trigger product_images_keep_last
  after delete on public.product_images
  for each row execute function public.keep_last_published_detail();

-- ---------------------------------------------------------------------------
-- Photos: at most 10, new ones go to the end, each file is used once
-- (limit mirrored in packages/shared/src/media.ts)
-- ---------------------------------------------------------------------------
alter table public.product_images
  add constraint product_images_storage_path_key unique (storage_path);

create function public.append_product_image()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- One upload at a time for each product, so parallel ones cannot exceed the limit.
  perform 1 from public.products where id = new.product_id for no key update;

  select count(*), coalesce(max(sort_order) + 1, 0) into v_count, new.sort_order
  from public.product_images where product_id = new.product_id;
  if v_count >= 10 then
    raise exception 'a product has at most 10 images' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger product_images_append
  before insert on public.product_images
  for each row execute function public.append_product_image();

-- The first photo is the main one. SECURITY INVOKER.
create function public.sort_product_images(p_product_id uuid, p_image_ids uuid[])
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- For somebody else's product RLS returns no row.
  perform 1 from public.products where id = p_product_id for no key update;
  if not found then
    raise exception 'product not found' using errcode = 'P0002';
  end if;

  -- A photo was added or removed since the page was opened.
  if (select array_agg(id order by id) from public.product_images where product_id = p_product_id)
    is distinct from (select array_agg(i order by i) from unnest(p_image_ids) i)
  then
    raise exception 'the photos have changed' using errcode = 'PT409';
  end if;

  update public.product_images i
  set sort_order = o.position - 1
  from unnest(p_image_ids) with ordinality as o(id, position)
  where i.id = o.id and i.product_id = p_product_id;
end;
$$;

revoke all on function public.sort_product_images(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.sort_product_images(uuid, uuid[]) to authenticated;

revoke all on function public.keep_published_description() from public, anon, authenticated;
revoke all on function public.keep_last_published_detail() from public, anon, authenticated;
revoke all on function public.append_product_image() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: a rejected or suspended seller can no longer add or replace files
-- ---------------------------------------------------------------------------
create function public.current_user_can_upload()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.seller_profiles s
    where s.owner_id = (select auth.uid()) and s.status in ('pending', 'approved')
  );
$$;

revoke all on function public.current_user_can_upload() from public, anon, authenticated;
grant execute on function public.current_user_can_upload() to authenticated;

alter policy media_insert_own_folder on storage.objects
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.current_user_can_upload()
  );

alter policy media_update_own_folder on storage.objects
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.current_user_can_upload()
  );

drop function public.current_user_has_seller_profile();
