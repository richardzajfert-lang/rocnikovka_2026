-- Marketplace prototype: profiles, sellers, products, product images, media storage.
--
-- Security model
--   * Every table has Row Level Security (RLS) enabled: nothing is visible by default.
--   * Column-level privileges stop users from changing sensitive columns
--     (a user cannot change their own role, a seller cannot change their own status).
--   * Sellers are approved only through public.review_seller(), which checks for admin.
--   * Public visitors (anon) see only approved sellers and published products.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('buyer', 'seller', 'admin');
create type public.seller_status as enum ('pending', 'approved', 'rejected');

-- ---------------------------------------------------------------------------
-- Generic helper: keep updated_at current
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created automatically on sign-up
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'buyer',
  display_name text check (char_length(display_name) <= 100),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The role is NEVER taken from user-supplied metadata.
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 100)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;  -- NOT role

-- ---------------------------------------------------------------------------
-- seller_profiles: seller application + public shop profile
-- NOTE: contact_email is shown publicly on approved seller profiles.
-- ---------------------------------------------------------------------------
create table public.seller_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 50),
  name text not null check (char_length(name) between 2 and 100),
  description text check (char_length(description) <= 2000),
  contact_email text check (char_length(contact_email) <= 254),
  logo_path text check (char_length(logo_path) <= 500),
  status public.seller_status not null default 'pending',
  rejection_reason text check (char_length(rejection_reason) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index seller_profiles_status_idx on public.seller_profiles (status);

create trigger seller_profiles_set_updated_at
  before update on public.seller_profiles
  for each row execute function public.set_updated_at();

alter table public.seller_profiles enable row level security;

create policy seller_profiles_select on public.seller_profiles
  for select to anon, authenticated
  using (
    status = 'approved'
    or owner_id = (select auth.uid())
    or public.is_admin()
  );

-- A signed-in user may apply once, and only as 'pending'.
create policy seller_profiles_insert_own on public.seller_profiles
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'pending');

create policy seller_profiles_update_own on public.seller_profiles
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

revoke all on public.seller_profiles from anon, authenticated;
grant select on public.seller_profiles to anon, authenticated;
grant insert (owner_id, slug, name, description, contact_email, logo_path)
  on public.seller_profiles to authenticated;
-- status, rejection_reason and slug are deliberately not updatable by the owner.
grant update (name, description, contact_email, logo_path)
  on public.seller_profiles to authenticated;

-- Admin decision. SECURITY DEFINER so it can change status; it checks is_admin() itself.
create function public.review_seller(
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
      rejection_reason = case when p_status = 'rejected' then p_reason else null end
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

revoke all on function public.review_seller(uuid, public.seller_status, text)
  from public, anon, authenticated;
grant execute on function public.review_seller(uuid, public.seller_status, text)
  to authenticated;

-- Ownership helpers used by policies (SECURITY DEFINER: independent of the caller's RLS).
create function public.owns_approved_seller(p_seller_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.seller_profiles s
    where s.id = p_seller_id
      and s.owner_id = (select auth.uid())
      and s.status = 'approved'
  );
$$;

create function public.current_user_has_seller_profile()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.seller_profiles s
    where s.owner_id = (select auth.uid())
  );
$$;

-- Functions are executable by PUBLIC by default; restrict and re-grant explicitly.
revoke all on function public.is_admin() from public;
revoke all on function public.owns_approved_seller(uuid) from public;
revoke all on function public.current_user_has_seller_profile() from public;
revoke all on function public.set_updated_at() from public;
revoke all on function public.handle_new_user() from public;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.owns_approved_seller(uuid) to anon, authenticated;
grant execute on function public.current_user_has_seller_profile() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.seller_profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 150),
  description text check (char_length(description) <= 5000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_seller_idx on public.products (seller_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

create policy products_select on public.products
  for select to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.seller_profiles s
      where s.id = products.seller_id and s.owner_id = (select auth.uid())
    )
    or (
      is_published
      and exists (
        select 1 from public.seller_profiles s
        where s.id = products.seller_id and s.status = 'approved'
      )
    )
  );

create policy products_insert_own on public.products
  for insert to authenticated
  with check (public.owns_approved_seller(seller_id));

create policy products_update_own on public.products
  for update to authenticated
  using (public.owns_approved_seller(seller_id))
  with check (public.owns_approved_seller(seller_id));

create policy products_delete_own on public.products
  for delete to authenticated
  using (public.owns_approved_seller(seller_id));

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert (seller_id, title, description, is_published) on public.products to authenticated;
grant update (title, description, is_published) on public.products to authenticated;
grant delete on public.products to authenticated;

-- ---------------------------------------------------------------------------
-- product_images: metadata for files stored in the `media` bucket
-- ---------------------------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null check (char_length(storage_path) <= 500),
  alt_text text check (char_length(alt_text) <= 200),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id);

alter table public.product_images enable row level security;

-- Visible exactly when the parent product is visible (products RLS applies in the subquery).
create policy product_images_select on public.product_images
  for select to anon, authenticated
  using (
    exists (select 1 from public.products p where p.id = product_images.product_id)
  );

create policy product_images_insert_own on public.product_images
  for insert to authenticated
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

create policy product_images_update_own on public.product_images
  for update to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and public.owns_approved_seller(p.seller_id)
    )
  )
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

create policy product_images_delete_own on public.product_images
  for delete to authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and public.owns_approved_seller(p.seller_id)
    )
  );

revoke all on public.product_images from anon, authenticated;
grant select on public.product_images to anon, authenticated;
grant insert (product_id, storage_path, alt_text, sort_order) on public.product_images to authenticated;
grant update (alt_text, sort_order) on public.product_images to authenticated;
grant delete on public.product_images to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: one public-read bucket, files live under `<user id>/...`
-- Public read is fine for a prototype (URLs are unguessable UUID paths).
-- Limits mirror packages/shared/src/media.ts.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Users with a seller profile (even pending, so logos can be uploaded while applying)
-- may write only inside their own folder.
create policy media_insert_own_folder on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.current_user_has_seller_profile()
  );

create policy media_select_own_folder on storage.objects
  for select to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy media_update_own_folder on storage.objects
  for update to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy media_delete_own_folder on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
