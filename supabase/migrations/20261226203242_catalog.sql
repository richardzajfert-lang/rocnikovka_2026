-- Catalog: categories, materials, prices, variants with stock, public seller details.
--
-- Security model (see also the init migration)
--   * Categories, subcategories and materials are read-only for clients; migrations fill them.
--   * Materials and variants are visible exactly when their product is visible.
--   * product slug and seller approved_at are set by the database, never by clients.
--   * contact_email is no longer readable by clients, except through
--     public.get_seller_contact_email() for the owner and admins.
--   * Images and logos must be stored in the seller's own folder.
--
-- The migration expects no existing products: products.slug is required from the start.
-- Text limits mirror packages/shared/src/catalog.ts.

create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------------
-- Lookup tables
-- ---------------------------------------------------------------------------
create table public.categories (
  slug text primary key
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 50),
  name text not null check (char_length(name) between 1 and 100),
  description text not null check (char_length(description) between 1 and 500),
  sort_order integer not null default 0
);

create table public.subcategories (
  category_slug text not null references public.categories (slug) on update cascade,
  slug text not null
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 50),
  name text not null check (char_length(name) between 1 and 100),
  sort_order integer not null default 0,
  primary key (category_slug, slug)
);

create table public.materials (
  slug text primary key
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 50),
  name text not null check (char_length(name) between 1 and 100),
  sort_order integer not null default 0
);

alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.materials enable row level security;

create policy categories_select on public.categories
  for select to anon, authenticated using (true);
create policy subcategories_select on public.subcategories
  for select to anon, authenticated using (true);
create policy materials_select on public.materials
  for select to anon, authenticated using (true);

revoke all on public.categories, public.subcategories, public.materials from anon, authenticated;
grant select on public.categories, public.subcategories, public.materials to anon, authenticated;

insert into public.categories (slug, name, description, sort_order) values
  ('sperky', 'Šperky',
   'Šperky ze stříbra, kamenů a dřeva od českých zlatníků a návrhářů. Každý kus je originál, který vznikl v malé dílně.', 1),
  ('domaci-dekorace', 'Domácí dekorace',
   'Keramika, dřevo a textil, které zútulní váš domov. Vyrobeno ručně v malých sériích.', 2),
  ('obleceni', 'Oblečení', 'Oblečení ze lnu a vlny, ušité a utkané v českých dílnách.', 3),
  ('doplnky', 'Doplňky', 'Peněženky, šátky a drobnosti z kůže, lnu a dřeva pro každý den.', 4),
  ('umeni', 'Umění', 'Akvarely, tisky a kresby přímo od autorů.', 5);

insert into public.subcategories (category_slug, slug, name, sort_order) values
  ('sperky', 'nahrdelniky', 'Náhrdelníky', 1),
  ('sperky', 'nausnice', 'Náušnice', 2),
  ('sperky', 'prsteny', 'Prsteny', 3),
  ('sperky', 'naramky', 'Náramky', 4),
  ('domaci-dekorace', 'keramika', 'Keramika', 1),
  ('domaci-dekorace', 'drevene-nadobi', 'Dřevěné nádobí', 2),
  ('domaci-dekorace', 'bytovy-textil', 'Bytový textil', 3),
  ('obleceni', 'haleny-a-kosile', 'Haleny a košile', 1),
  ('obleceni', 'svetry', 'Svetry', 2),
  ('obleceni', 'sukne', 'Sukně', 3),
  ('doplnky', 'kozene-zbozi', 'Kožené zboží', 1),
  ('doplnky', 'satky-a-saly', 'Šátky a šály', 2),
  ('doplnky', 'drobnosti', 'Drobnosti', 3),
  ('umeni', 'akvarely', 'Akvarely', 1),
  ('umeni', 'tisky', 'Tisky', 2);

insert into public.materials (slug, name, sort_order) values
  ('stribro', 'Stříbro', 1),
  ('drevo', 'Dřevo', 2),
  ('kuze', 'Kůže', 3),
  ('prirodni-kamen', 'Přírodní kámen', 4),
  ('len', 'Len', 5),
  ('vlna', 'Vlna', 6),
  ('hlina', 'Hlína', 7),
  ('papir', 'Papír', 8);

-- ---------------------------------------------------------------------------
-- seller_profiles: public details, approval date, private contact e-mail
-- ---------------------------------------------------------------------------
alter table public.seller_profiles
  add column city text check (char_length(city) between 1 and 100),
  add column craft text check (char_length(craft) between 1 and 100),
  add column quote text check (char_length(quote) between 1 and 300),
  add column approved_at timestamptz;

-- The real approval date of older sellers is unknown; the application date is the closest one.
update public.seller_profiles set approved_at = created_at where status = 'approved';

alter table public.seller_profiles
  add constraint seller_profiles_approved_at_check
    check (status <> 'approved' or approved_at is not null),
  add constraint seller_profiles_logo_folder_check
    check (
      logo_path ~ '^[^/]+/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp)$'
      and split_part(logo_path, '/', 1) = owner_id::text
    );

grant insert (city, craft, quote) on public.seller_profiles to authenticated;
grant update (city, craft, quote) on public.seller_profiles to authenticated;

-- Column list instead of the whole table: contact_email is left out on purpose.
-- Clients must name the columns they read, `select *` is refused.
revoke select on public.seller_profiles from anon, authenticated;
grant select (
  id, owner_id, slug, name, description, city, craft, quote, logo_path,
  status, rejection_reason, approved_at, created_at, updated_at
) on public.seller_profiles to anon, authenticated;

create function public.get_seller_contact_email(p_seller_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select s.contact_email
  from public.seller_profiles s
  where s.id = p_seller_id
    and (s.owner_id = (select auth.uid()) or public.is_admin());
$$;

revoke all on function public.get_seller_contact_email(uuid) from public, anon, authenticated;
grant execute on function public.get_seller_contact_email(uuid) to authenticated;

-- Same as before, and it records the first approval. Existing grants stay in place.
create or replace function public.review_seller(
  p_seller_id uuid,
  p_status public.seller_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_status = 'pending' then
    raise exception 'a review must approve or reject' using errcode = '22023';
  end if;

  update public.seller_profiles
  set status = p_status,
      rejection_reason = case when p_status = 'rejected' then p_reason else null end,
      approved_at = case when p_status = 'approved' then coalesce(approved_at, now())
                         else approved_at end
  where id = p_seller_id
  returning owner_id into v_owner;

  if v_owner is null then
    raise exception 'seller not found' using errcode = 'P0002';
  end if;

  if p_status = 'approved' then
    update public.profiles set role = 'seller' where id = v_owner and role = 'buyer';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
alter table public.products
  add column slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  -- Whole Czech crowns including VAT.
  add column price_czk integer check (price_czk between 1 and 1000000),
  add column category_slug text,
  add column subcategory_slug text,
  add column dimensions text check (char_length(dimensions) between 1 and 200),
  -- Name of the one selectable option, e.g. chain length. Its values are product_variants.
  add column option_name text check (char_length(option_name) between 1 and 50),
  -- MATCH FULL: a draft has either both slugs or none.
  add constraint products_subcategory_fkey
    foreign key (category_slug, subcategory_slug)
    references public.subcategories (category_slug, slug) match full
    on update cascade,
  add constraint products_published_complete_check
    check (
      not is_published
      or (price_czk is not null and subcategory_slug is not null and dimensions is not null)
    );

create index products_subcategory_idx on public.products (category_slug, subcategory_slug);

-- Creates the slug from the title: "Náušnice List" -> nausnice-list, then nausnice-list-2.
-- SECURITY DEFINER: it must also see slugs of products hidden from the caller.
create function public.set_product_slug()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_base text;
  v_slug text;
  v_number integer := 1;
begin
  v_base := regexp_replace(
    extensions.unaccent('extensions.unaccent'::regdictionary, lower(new.title)),
    '[^a-z0-9]+', '-', 'g'
  );
  v_base := btrim(left(btrim(v_base, '-'), 80), '-');
  if v_base = '' then
    v_base := 'vyrobek';
  end if;

  -- One insert at a time, so two products with the same title cannot pick the same slug.
  perform pg_advisory_xact_lock(hashtext('public.products.slug'));

  v_slug := v_base;
  while exists (select 1 from public.products p where p.slug = v_slug) loop
    v_number := v_number + 1;
    v_slug := v_base || '-' || v_number;
  end loop;

  new.slug := v_slug;
  return new;
end;
$$;

revoke all on function public.set_product_slug() from public, anon, authenticated;

create trigger products_set_slug
  before insert on public.products
  for each row when (new.slug is null)
  execute function public.set_product_slug();

-- slug is deliberately in neither list: links to a product must keep working.
grant insert (price_czk, category_slug, subcategory_slug, dimensions, option_name)
  on public.products to authenticated;
grant update (price_czk, category_slug, subcategory_slug, dimensions, option_name)
  on public.products to authenticated;

-- ---------------------------------------------------------------------------
-- product_materials
-- ---------------------------------------------------------------------------
create table public.product_materials (
  product_id uuid not null references public.products (id) on delete cascade,
  material_slug text not null references public.materials (slug) on update cascade,
  primary key (product_id, material_slug)
);

create index product_materials_material_idx on public.product_materials (material_slug);

alter table public.product_materials enable row level security;

-- Visible exactly when the parent product is visible (products RLS applies in the subquery).
create policy product_materials_select on public.product_materials
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p where p.id = product_materials.product_id)
  );

create policy product_materials_insert_own on public.product_materials
  for insert to authenticated
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_materials.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

create policy product_materials_delete_own on public.product_materials
  for delete to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_materials.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

revoke all on public.product_materials from anon, authenticated;
grant select on public.product_materials to anon, authenticated;
grant insert (product_id, material_slug) on public.product_materials to authenticated;
grant delete on public.product_materials to authenticated;

-- ---------------------------------------------------------------------------
-- product_variants: stock per option value
-- A product without an option has one variant whose value is null.
-- ---------------------------------------------------------------------------
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  value text check (char_length(value) between 1 and 50),
  stock integer not null default 0 check (stock between 0 and 9999),
  sort_order integer not null default 0,
  constraint product_variants_value_key unique nulls not distinct (product_id, value)
);

alter table public.product_variants enable row level security;

create policy product_variants_select on public.product_variants
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p where p.id = product_variants.product_id)
  );

create policy product_variants_insert_own on public.product_variants
  for insert to authenticated
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

create policy product_variants_update_own on public.product_variants
  for update to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and public.owns_approved_seller(p.seller_id)
    )
  )
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

create policy product_variants_delete_own on public.product_variants
  for delete to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

revoke all on public.product_variants from anon, authenticated;
grant select on public.product_variants to anon, authenticated;
grant insert (product_id, value, stock, sort_order) on public.product_variants to authenticated;
grant update (value, stock, sort_order) on public.product_variants to authenticated;
grant delete on public.product_variants to authenticated;

-- ---------------------------------------------------------------------------
-- product_images: only files from the seller's own folder
-- ---------------------------------------------------------------------------
alter table public.product_images
  add constraint product_images_storage_path_format_check
    check (
      storage_path ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp)$'
    );

-- storage_path has no update grant, so checking inserts is enough.
alter policy product_images_insert_own on public.product_images
  with check (
    split_part(storage_path, '/', 1) = (select auth.uid())::text
    and exists (
      select 1 from public.products p
      where p.id = product_images.product_id and public.owns_approved_seller(p.seller_id)
    )
  );
