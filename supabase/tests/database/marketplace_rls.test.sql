-- pgTAP tests for the marketplace access rules. Run with: pnpm db:test
-- Everything runs in one transaction that is rolled back at the end.
begin;

select plan(14);

-- The local sample data (supabase/seed.sql) would change the counts below.
-- Everything else is removed by cascade, and the final rollback brings it back.
delete from auth.users;

-- ---------------------------------------------------------------------------
-- Seed data (as superuser, which bypasses RLS)
--   a1 = seller with approved shop   b1 = seller with pending shop
--   c1 = plain buyer                 d1 = admin
-- ---------------------------------------------------------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'approved-seller@example.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'pending-seller@example.test'),
  ('00000000-0000-0000-0000-0000000000c1', 'buyer@example.test'),
  ('00000000-0000-0000-0000-0000000000d1', 'admin@example.test');

update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';

insert into public.seller_profiles
  (id, owner_id, slug, name, status, approved_at, description, city, craft, contact_email,
   address_street, address_city, address_postal_code)
values
  ('11111111-1111-1111-1111-1111111111a1', '00000000-0000-0000-0000-0000000000a1',
   'approved-shop', 'Approved Shop', 'approved', now(), 'Text', 'Praha', 'keramika',
   'approved-seller@example.test', 'Dlouhá 1', 'Praha', '11000'),
  ('11111111-1111-1111-1111-1111111111b1', '00000000-0000-0000-0000-0000000000b1',
   'pending-shop', 'Pending Shop', 'pending', null, 'Text', 'Brno', 'šperky',
   'pending-seller@example.test', 'Krátká 2', 'Brno', '60200');

insert into public.products
  (id, seller_id, title, is_published, price_czk, category_slug, subcategory_slug, dimensions)
values
  ('22222222-2222-2222-2222-2222222222a1', '11111111-1111-1111-1111-1111111111a1',
   'Visible product', true, 100, 'sperky', 'prsteny', '1 cm'),
  ('22222222-2222-2222-2222-2222222222a2', '11111111-1111-1111-1111-1111111111a1',
   'Draft product', false, null, null, null, null),
  ('22222222-2222-2222-2222-2222222222b1', '11111111-1111-1111-1111-1111111111b1',
   'Product of pending seller', true, 100, 'sperky', 'prsteny', '1 cm');

insert into public.product_images (product_id, storage_path) values
  ('22222222-2222-2222-2222-2222222222a1', 
   '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-3333333333a1.jpg'),
  ('22222222-2222-2222-2222-2222222222b1', 
   '00000000-0000-0000-0000-0000000000b1/33333333-3333-3333-3333-3333333333b1.jpg');

-- ---------------------------------------------------------------------------
-- Anonymous visitor
-- ---------------------------------------------------------------------------
set local role anon;

select is(
  (select count(*) from public.seller_profiles), 1::bigint,
  'anon sees only approved sellers'
);
select is(
  (select count(*) from public.products), 1::bigint,
  'anon sees only published products of approved sellers'
);
select is(
  (select count(*) from public.product_images), 1::bigint,
  'anon sees only images of visible products'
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

select is(
  (select count(*) from public.seller_profiles
   where owner_id = '00000000-0000-0000-0000-0000000000b1'), 1::bigint,
  'pending seller can see their own profile'
);
select throws_ok(
  $$insert into public.products (seller_id, title)
    values ('11111111-1111-1111-1111-1111111111b1', 'Not allowed yet')$$,
  '42501', null,
  'pending seller cannot create products'
);
select throws_ok(
  $$update public.seller_profiles set status = 'approved'
    where owner_id = '00000000-0000-0000-0000-0000000000b1'$$,
  '42501', null,
  'seller cannot approve themselves'
);

reset role;

-- ---------------------------------------------------------------------------
-- Buyer (c1)
-- ---------------------------------------------------------------------------
select set_config(
  'request.jwt.claims',
  json_build_object('sub', '00000000-0000-0000-0000-0000000000c1', 'role', 'authenticated')::text,
  true
);
set local role authenticated;

select throws_ok(
  $$update public.profiles set role = 'admin'
    where id = '00000000-0000-0000-0000-0000000000c1'$$,
  '42501', null,
  'user cannot promote themselves to admin'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111b1', 'approved', now())$$,
  '42501', null,
  'non-admin cannot review sellers'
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

select lives_ok(
  $$insert into public.products (seller_id, title)
    values ('11111111-1111-1111-1111-1111111111a1', 'New product')$$,
  'approved seller can create products in their own shop'
);
select throws_ok(
  $$insert into public.products (seller_id, title)
    values ('11111111-1111-1111-1111-1111111111b1', 'Into someone elses shop')$$,
  '42501', null,
  'approved seller cannot create products in another shop'
);

reset role;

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
  (select count(*) from public.seller_profiles), 2::bigint,
  'admin sees pending and approved sellers'
);
select lives_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111b1', 'approved', now())$$,
  'admin can approve a seller'
);

reset role;

-- Results of the approval (checked as superuser)
select is(
  (select status::text from public.seller_profiles
   where id = '11111111-1111-1111-1111-1111111111b1'), 'approved',
  'seller status is approved after review'
);
select is(
  (select role::text from public.profiles
   where id = '00000000-0000-0000-0000-0000000000b1'), 'seller',
  'approved seller gets the seller role'
);

select * from finish();

rollback;
