-- pgTAP tests for the catalog tables. Run with: pnpm db:test
begin;

select plan(50);

-- The local sample data (supabase/seed.sql) would change the counts below.
-- Everything else is removed by cascade, and the final rollback brings it back.
delete from auth.users;

-- ---------------------------------------------------------------------------
-- Seed data (as superuser, which bypasses RLS)
--   a1, a2 = sellers with approved shops   b1 = seller with pending shop   d1 = admin
-- ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'seller-one@example.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'seller-two@example.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'pending-seller@example.test'),
  ('00000000-0000-0000-0000-0000000000d1', 'admin@example.test');

update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';

insert into public.seller_profiles
  (id, owner_id, slug, name, contact_email, status, approved_at,
   description, city, craft, address_street, address_city, address_postal_code)
values
  ('11111111-1111-1111-1111-1111111111a1', '00000000-0000-0000-0000-0000000000a1',
   'shop-one', 'Shop One', 'one@example.test', 'approved', now(),
   'Text', 'Praha', 'keramika', 'Dlouhá 1', 'Praha', '11000'),
  ('11111111-1111-1111-1111-1111111111a2', '00000000-0000-0000-0000-0000000000a2',
   'shop-two', 'Shop Two', 'two@example.test', 'approved', now(),
   'Text', 'Praha', 'keramika', 'Dlouhá 1', 'Praha', '11000'),
  ('11111111-1111-1111-1111-1111111111b1', '00000000-0000-0000-0000-0000000000b1',
   'shop-pending', 'Shop Pending', 'pending@example.test', 'pending', null,
   'Text', 'Praha', 'keramika', 'Dlouhá 1', 'Praha', '11000');

insert into public.products
  (id, seller_id, title, is_published, price_czk, category_slug, subcategory_slug, dimensions)
values
  ('22222222-2222-2222-2222-2222222222a1', '11111111-1111-1111-1111-1111111111a1',
   'Published one', true, 100, 'sperky', 'prsteny', '1 cm'),
  ('22222222-2222-2222-2222-2222222222d1', '11111111-1111-1111-1111-1111111111a1',
   'Draft one', false, null, null, null, null),
  ('22222222-2222-2222-2222-2222222222a2', '11111111-1111-1111-1111-1111111111a2',
   'Published two', true, 200, 'sperky', 'nausnice', '2 cm'),
  ('22222222-2222-2222-2222-2222222222b1', '11111111-1111-1111-1111-1111111111b1',
   'Product of pending seller', true, 300, 'sperky', 'nausnice', '3 cm');

insert into public.product_materials (product_id, material_slug)
select id, 'stribro' from public.products;

insert into public.product_variants (product_id, stock)
select id, 5 from public.products;

-- ---------------------------------------------------------------------------
-- Table setup and reference data
-- ---------------------------------------------------------------------------
select is(
  (select count(*) from pg_class
   where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity),
  0::bigint, 'every public table has row level security enabled'
);
select is((select count(*) from public.categories), 5::bigint, 'categories are filled');
select is((select count(*) from public.subcategories), 15::bigint, 'subcategories are filled');
select is((select count(*) from public.materials), 8::bigint, 'materials are filled');

-- ---------------------------------------------------------------------------
-- Constraints and slugs (as superuser)
-- ---------------------------------------------------------------------------
select throws_ok(
  $$insert into public.products (seller_id, title, is_published)
    values ('11111111-1111-1111-1111-1111111111a1', 'Incomplete', true)$$,
  '23514', null, 'an incomplete product cannot be published'
);
select throws_ok(
  $$insert into public.products (seller_id, title, category_slug)
    values ('11111111-1111-1111-1111-1111111111a1', 'Half category', 'sperky')$$,
  '23503', null, 'a category needs a subcategory'
);
select throws_ok(
  $$insert into public.products (seller_id, title, category_slug, subcategory_slug)
    values ('11111111-1111-1111-1111-1111111111a1', 'Wrong pair', 'umeni', 'prsteny')$$,
  '23503', null, 'the subcategory must belong to the category'
);
select throws_ok(
  $$insert into public.products (seller_id, title, price_czk)
    values ('11111111-1111-1111-1111-1111111111a1', 'Free', 0)$$,
  '23514', null, 'the price must be positive'
);
select throws_ok(
  $$insert into public.product_variants (product_id, stock)
    values ('22222222-2222-2222-2222-2222222222a1', 1)$$,
  '23505', null, 'a product has at most one variant without a value'
);
select throws_ok(
  $$update public.product_variants set stock = -1$$,
  '23514', null, 'stock cannot be negative'
);
select throws_ok(
  $$insert into public.seller_profiles (owner_id, slug, name, status)
    values ('00000000-0000-0000-0000-0000000000d1', 'no-date', 'No date', 'approved')$$,
  '23514', null, 'an approved seller needs an approval date'
);

insert into public.products (id, seller_id, title) values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-1111111111a1',
   'Příliš žluťoučký kůň: 2 × 3!'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-1111111111a2',
   'Příliš žluťoučký kůň 2 3'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-1111111111a1', '!!!'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-1111111111a1',
   repeat('dlouhy nazev ', 11));

select matches(
  (select slug from public.products where id = '22222222-2222-2222-2222-222222222201'),
  '^prilis-zlutoucky-kun-2-(x-)?3$', 'the slug is the title without diacritics'
);
select is(
  (select count(distinct slug) from public.products
   where id in ('22222222-2222-2222-2222-222222222201', '22222222-2222-2222-2222-222222222202')),
  2::bigint, 'similar titles get different slugs'
);
select is(
  (select slug from public.products where id = '22222222-2222-2222-2222-222222222203'),
  'vyrobek', 'a title without letters still gets a slug'
);
select ok(
  (select char_length(slug) <= 80 from public.products
   where id = '22222222-2222-2222-2222-222222222204'),
  'a long title gets a shortened slug'
);
insert into public.products (seller_id, title) values
  ('11111111-1111-1111-1111-1111111111a1', 'Published one');
select is(
  (select count(*) from public.products where slug = 'published-one-2'),
  1::bigint, 'a repeated title gets a numbered slug'
);

-- ---------------------------------------------------------------------------
-- Anonymous visitor
-- ---------------------------------------------------------------------------
set local role anon;

select is((select count(*) from public.categories), 5::bigint, 'anon reads categories');
select is((select count(*) from public.subcategories), 15::bigint, 'anon reads subcategories');
select is((select count(*) from public.materials), 8::bigint, 'anon reads materials');
select is(
  (select count(*) from public.product_materials), 2::bigint,
  'anon sees materials of visible products only'
);
select is(
  (select count(*) from public.product_variants), 2::bigint,
  'anon sees variants of visible products only'
);
select lives_ok(
  $$select slug, name, city, craft, quote, approved_at from public.seller_profiles$$,
  'anon reads public seller details'
);
select throws_ok(
  $$select contact_email from public.seller_profiles$$,
  '42501', null, 'anon cannot read contact e-mails'
);
select throws_ok(
  $$select contact_email from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a1')$$,
  '42501', null, 'anon cannot ask for a contact e-mail'
);
select throws_ok(
  $$insert into public.product_variants (product_id, value)
    values ('22222222-2222-2222-2222-2222222222a1', 'x')$$,
  '42501', null, 'anon cannot create variants'
);
select throws_ok(
  $$insert into public.product_materials (product_id, material_slug)
    values ('22222222-2222-2222-2222-2222222222a1', 'len')$$,
  '42501', null, 'anon cannot add materials to products'
);

reset role;

-- ---------------------------------------------------------------------------
-- Pending seller (b1)
-- ---------------------------------------------------------------------------
select set_config(
  'request.jwt.claims',
  json_build_object('sub', '00000000-0000-0000-0000-0000000000b1', 'role', 'authenticated')::text,
  true
);
set local role authenticated;

select throws_ok(
  $$insert into public.product_variants (product_id, value)
    values ('22222222-2222-2222-2222-2222222222b1', 'x')$$,
  '42501', null, 'a pending seller cannot create variants'
);
select throws_ok(
  $$insert into public.product_materials (product_id, material_slug)
    values ('22222222-2222-2222-2222-2222222222b1', 'len')$$,
  '42501', null, 'a pending seller cannot add materials'
);
select throws_ok(
  $$update public.seller_profiles set approved_at = now()
    where owner_id = '00000000-0000-0000-0000-0000000000b1'$$,
  '42501', null, 'a seller cannot set the approval date'
);

reset role;

-- ---------------------------------------------------------------------------
-- Approved seller (a1)
-- ---------------------------------------------------------------------------
select set_config(
  'request.jwt.claims',
  json_build_object('sub', '00000000-0000-0000-0000-0000000000a1', 'role', 'authenticated')::text,
  true
);
set local role authenticated;

select throws_ok(
  $$insert into public.categories (slug, name, description) values ('x', 'X', 'X')$$,
  '42501', null, 'a seller cannot create categories'
);
select throws_ok(
  $$insert into public.subcategories (category_slug, slug, name) values ('sperky', 'x', 'X')$$,
  '42501', null, 'a seller cannot create subcategories'
);
select throws_ok(
  $$update public.materials set name = 'X'$$,
  '42501', null, 'a seller cannot change materials'
);
select lives_ok(
  $$update public.products
    set price_czk = 150, category_slug = 'umeni', subcategory_slug = 'tisky',
        dimensions = 'A4', option_name = 'Barva', is_published = true
    where id = '22222222-2222-2222-2222-2222222222d1'$$,
  'a seller can complete and publish a draft'
);
select throws_ok(
  $$update public.products set slug = 'other'
    where id = '22222222-2222-2222-2222-2222222222a1'$$,
  '42501', null, 'a seller cannot change a slug'
);
select throws_ok(
  $$insert into public.products (seller_id, title, slug)
    values ('11111111-1111-1111-1111-1111111111a1', 'Own slug', 'own-slug')$$,
  '42501', null, 'a seller cannot choose a slug'
);
select lives_ok(
  $$insert into public.products (seller_id, title)
    values ('11111111-1111-1111-1111-1111111111a1', 'Published two')$$,
  'a seller can reuse the title of a product from another shop'
);
select lives_ok(
  $$insert into public.product_variants (product_id, value, stock)
    values ('22222222-2222-2222-2222-2222222222d1', 'Modrá', 2)$$,
  'a seller can add variants to their product'
);
select throws_ok(
  $$insert into public.product_variants (product_id, value)
    values ('22222222-2222-2222-2222-2222222222a2', 'x')$$,
  '42501', null, 'a seller cannot add variants to a foreign product'
);
select lives_ok(
  $$insert into public.product_materials (product_id, material_slug)
    values ('22222222-2222-2222-2222-2222222222a1', 'len')$$,
  'a seller can add materials to their product'
);
select throws_ok(
  $$insert into public.product_materials (product_id, material_slug)
    values ('22222222-2222-2222-2222-2222222222a2', 'len')$$,
  '42501', null, 'a seller cannot add materials to a foreign product'
);

-- RLS silently skips foreign rows in UPDATE and DELETE; the effect is checked below.
update public.product_variants set stock = 9;
delete from public.product_materials where material_slug = 'stribro';

select lives_ok(
  $$insert into public.product_images (product_id, storage_path)
    values ('22222222-2222-2222-2222-2222222222a1',
      '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333301.jpg')$$,
  'a seller can use an image from their folder'
);
select throws_ok(
  $$insert into public.product_images (product_id, storage_path)
    values ('22222222-2222-2222-2222-2222222222a1',
      '00000000-0000-0000-0000-0000000000a2/33333333-3333-3333-3333-333333333302.jpg')$$,
  '42501', null, 'a seller cannot use an image from a foreign folder'
);
select throws_ok(
  $$insert into public.product_images (product_id, storage_path)
    values ('22222222-2222-2222-2222-2222222222a1',
      '00000000-0000-0000-0000-0000000000a1/photo.svg')$$,
  '23514', null, 'an image path must have the agreed form'
);
select throws_ok(
  $$update public.seller_profiles
    set logo_path = '00000000-0000-0000-0000-0000000000a2/33333333-3333-3333-3333-333333333303.png'
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  '23514', null, 'a seller cannot use a logo from a foreign folder'
);
select is(
  (select contact_email from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a1')),
  'one@example.test', 'a seller reads their own contact e-mail'
);
select is(
  (select contact_email from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a2')),
  null, 'a seller does not get a foreign contact e-mail'
);

reset role;

select is(
  (select count(*) from public.product_variants v join public.products p on p.id = v.product_id
   where p.seller_id <> '11111111-1111-1111-1111-1111111111a1' and v.stock = 5),
  2::bigint, 'a seller cannot change foreign stock'
);
select is(
  (select count(*) from public.product_materials where material_slug = 'stribro'),
  2::bigint, 'a seller removes only their own materials'
);

-- ---------------------------------------------------------------------------
-- Admin (d1)
-- ---------------------------------------------------------------------------
select set_config(
  'request.jwt.claims',
  json_build_object('sub', '00000000-0000-0000-0000-0000000000d1', 'role', 'authenticated')::text,
  true
);
set local role authenticated;

select is(
  (select contact_email from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a2')),
  'two@example.test', 'an admin reads contact e-mails'
);
select public.review_seller('11111111-1111-1111-1111-1111111111b1', 'approved', now());
select isnt(
  (select approved_at from public.seller_profiles
   where id = '11111111-1111-1111-1111-1111111111b1'),
  null, 'approval records its date'
);

reset role;

select * from finish();

rollback;
