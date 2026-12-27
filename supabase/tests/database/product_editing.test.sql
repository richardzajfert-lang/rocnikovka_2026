-- pgTAP tests for editing products by their seller. Run with: pnpm db:test
begin;

select plan(50);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

--   a1 = approved seller    a2 = another approved seller    b1 = waiting    c1 = suspended
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-0000000000' || u)::uuid, u || '@example.test'
from unnest(array['a1', 'a2', 'b1', 'c1']) u;

insert into public.seller_profiles
  (id, owner_id, slug, name, description, city, craft, contact_email,
   address_street, address_city, address_postal_code, status, approved_at, rejection_reason)
select ('11111111-1111-1111-1111-1111111111' || u)::uuid,
  ('00000000-0000-0000-0000-0000000000' || u)::uuid, 'shop-' || u, 'Shop', 'Text', 'Praha',
  'keramika', 'shop@example.test', 'Dlouhá 1', 'Praha', '11000', s::public.seller_status, a, r
from (values
  ('a1', 'approved', now(), null), ('a2', 'approved', now(), null),
  ('b1', 'pending', null, null), ('c1', 'rejected', now(), 'Pozastaveno')
) v(u, s, a, r);

-- e1 = older published product without a photo and a description    c1 = product of c1
insert into public.products
  (id, seller_id, title, is_published, price_czk, category_slug, subcategory_slug, dimensions)
values
  ('22222222-2222-2222-2222-2222222222e1', '11111111-1111-1111-1111-1111111111a1',
   'Older', true, 100, 'sperky', 'prsteny', '1 cm'),
  ('22222222-2222-2222-2222-2222222222c1', '11111111-1111-1111-1111-1111111111c1',
   'Suspended', true, 100, 'sperky', 'prsteny', '1 cm');

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_user,
                      'role', 'authenticated')::text,
    true
  );
$$;

create function pg_temp.product(p_title text) returns uuid language sql as $$
  select id from public.products where title = p_title;
$$;

create function pg_temp.add_photo(p_title text, p_number integer) returns void language sql as $$
  insert into public.product_images (product_id, storage_path)
  values (pg_temp.product(p_title),
    (select auth.uid()) || '/33333333-3333-3333-3333-' || lpad(p_number::text, 12, '0') || '.jpg');
$$;

create function pg_temp.upload(p_user text) returns void language sql as $$
  insert into storage.objects (bucket_id, name)
  values ('media', '00000000-0000-0000-0000-0000000000' || p_user || '/' || gen_random_uuid()
    || '.jpg');
$$;

-- ---------------------------------------------------------------------------
-- Who can call the functions
-- ---------------------------------------------------------------------------
set local role anon;
select throws_ok(
  $$select public.save_product('X', '[{"stock": 1}]', '{}')$$, '42501', null,
  'anon cannot save a product'
);
select throws_ok(
  $$select public.set_product_published('22222222-2222-2222-2222-2222222222e1', false)$$,
  '42501', null, 'anon cannot hide a product'
);
select throws_ok(
  $$select public.sort_product_images('22222222-2222-2222-2222-2222222222e1', '{}')$$,
  '42501', null, 'anon cannot sort photos'
);
reset role;

select pg_temp.sign_in('b1');
set local role authenticated;
select throws_ok(
  $$select public.save_product('X', '[{"stock": 1}]', '{}')$$, '42501', null,
  'a waiting seller cannot create a product'
);
select lives_ok($$select pg_temp.upload('b1')$$, 'a waiting seller can upload a file');
select throws_ok(
  $$select pg_temp.upload('a1')$$, '42501', null, 'nobody uploads to a foreign folder'
);
reset role;

-- ---------------------------------------------------------------------------
-- Suspended seller (c1)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('c1');
set local role authenticated;
select throws_ok(
  $$select public.save_product('X', '[{"stock": 1}]', '{}')$$, '42501', null,
  'a suspended seller cannot create a product'
);
select throws_ok(
  $$select public.save_product('X', '[{"stock": 1}]', '{}',
    '22222222-2222-2222-2222-2222222222c1')$$,
  'P0002', null, 'a suspended seller cannot edit a product'
);
select throws_ok(
  $$select public.set_product_published('22222222-2222-2222-2222-2222222222c1', true)$$,
  'P0002', null, 'a suspended seller cannot publish'
);
select throws_ok(
  $$select pg_temp.upload('c1')$$, '42501', null, 'a suspended seller cannot upload a file'
);
reset role;

-- ---------------------------------------------------------------------------
-- Saving a draft (a1)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a1');
set local role authenticated;

select lives_ok(
  $$select public.save_product('Hrnek', '[{"value": null, "stock": 3}]', '{}')$$,
  'a draft needs only a title'
);
select results_eq(
  $$select p.slug, p.is_published, v.value, v.stock from public.products p
    join public.product_variants v on v.product_id = p.id where p.title = 'Hrnek'$$,
  $$values ('hrnek', false, null::text, 3)$$, 'the draft is hidden and has its stock'
);
select lives_ok(
  $$select public.save_product('Hrnek', '[{"value": "M", "stock": 1}, {"value": "S", "stock": 2}]',
    '{hlina,drevo,hlina}', pg_temp.product('Hrnek'), 'Popis', 250, 'domaci-dekorace',
    (select slug from public.subcategories where category_slug = 'domaci-dekorace' limit 1),
    '8 cm', 'Velikost')$$,
  'the seller edits everything at once'
);
select results_eq(
  $$select value, stock from public.product_variants
    where product_id = pg_temp.product('Hrnek') order by sort_order$$,
  $$values ('M', 1), ('S', 2)$$, 'variants are replaced and keep their order'
);
select results_eq(
  $$select material_slug from public.product_materials
    where product_id = pg_temp.product('Hrnek') order by 1$$,
  $$values ('drevo'), ('hlina')$$, 'a repeated material is stored once'
);
create temp table kept as
  select id from public.product_variants
  where product_id = pg_temp.product('Hrnek') and value = 'S';
select lives_ok(
  $$select public.save_product('Hrnek', '[{"value": "S", "stock": 5}, {"value": "L", "stock": 0}]',
    '{hlina}', pg_temp.product('Hrnek'), 'Popis', 250, 'domaci-dekorace',
    (select slug from public.subcategories where category_slug = 'domaci-dekorace' limit 1),
    '8 cm', 'Velikost')$$,
  'the seller changes the variants'
);
select results_eq(
  $$select v.value, v.stock, k.id is not null from public.product_variants v
    left join kept k on k.id = v.id
    where v.product_id = pg_temp.product('Hrnek') order by v.sort_order$$,
  $$values ('S', 5, true), ('L', 0, false)$$, 'an unchanged value stays the same variant'
);

select throws_ok(
  $$select public.save_product('Jiný název', '[{"stock": 1}]', '{neznamy}',
    pg_temp.product('Hrnek'))$$,
  '23503', null, 'an unknown material is refused'
);
select results_eq(
  $$select title, price_czk from public.products where id = pg_temp.product('Hrnek')$$,
  $$values ('Hrnek', 250)$$, 'after an error nothing is saved'
);
select throws_ok(
  $$select public.save_product('X', '[]', '{}')$$, '22023', null, 'a variant is required'
);
select throws_ok(
  $$select public.save_product('X', null, '{}')$$, '22023', null, 'variants cannot be null'
);
select throws_ok(
  $$select public.save_product('X', '[{"value": "S", "stock": 1}]', '{}')$$, '22023', null,
  'a value needs the name of the option'
);
select throws_ok(
  $$select public.save_product('X', '[{"value": "S", "stock": 1}, {"value": "S", "stock": 2}]',
    '{}', p_option_name => 'Velikost')$$,
  '22023', null, 'values must be different'
);
select throws_ok(
  $$select public.save_product('X', '[{"value": null, "stock": 1}]', '{}',
    p_option_name => 'Velikost')$$,
  '22023', null, 'an option needs values'
);
select throws_ok(
  $$select public.save_product('X', '[{"stock": -1}]', '{}')$$, '23514', null,
  'the stock cannot be negative'
);

-- ---------------------------------------------------------------------------
-- Publishing (a1)
-- ---------------------------------------------------------------------------
select throws_ok(
  $$update public.products set is_published = true where title = 'Hrnek'$$, '42501', null,
  'is_published cannot be changed directly'
);
select throws_ok(
  $$select public.set_product_published(pg_temp.product('Hrnek'), true)$$, '23514',
  'the product is not complete', 'a product without a photo cannot be published'
);
select lives_ok(
  $$select pg_temp.add_photo('Hrnek', n) from generate_series(1, 10) n$$, '10 photos are allowed'
);
select throws_ok(
  $$select pg_temp.add_photo('Hrnek', 11)$$, '23514', null, 'the 11th photo is refused'
);
select results_eq(
  $$select right(split_part(storage_path, '.', 1), 2)::integer from public.product_images
    where product_id = pg_temp.product('Hrnek') order by sort_order$$,
  $$select generate_series(1, 10)$$, 'photos keep the order in which they were added'
);
select throws_ok(
  $$insert into public.product_images (product_id, storage_path)
    select '22222222-2222-2222-2222-2222222222e1', storage_path
    from public.product_images limit 1$$,
  '23505', null, 'a file belongs to one product'
);
select lives_ok(
  $$select public.set_product_published(pg_temp.product('Hrnek'), true)$$,
  'a complete product can be published'
);
select lives_ok(
  $$select public.set_product_published(pg_temp.product('Hrnek'), true)$$,
  'publishing twice changes nothing'
);

-- ---------------------------------------------------------------------------
-- A published product stays complete (a1)
-- ---------------------------------------------------------------------------
select throws_ok(
  $$update public.products set description = ' ' where title = 'Hrnek'$$, '23514', null,
  'a published product keeps its description'
);
select throws_ok(
  $$update public.products set price_czk = null where title = 'Hrnek'$$, '23514', null,
  'a published product keeps its price'
);
select throws_ok(
  $$delete from public.product_materials where product_id = pg_temp.product('Hrnek')$$,
  '23514', null, 'a published product keeps a material'
);
select throws_ok(
  $$delete from public.product_variants where product_id = pg_temp.product('Hrnek')$$,
  '23514', null, 'a published product keeps a variant'
);
select throws_ok(
  $$delete from public.product_images where product_id = pg_temp.product('Hrnek')$$,
  '23514', null, 'a published product keeps a photo'
);
select lives_ok(
  $$select public.save_product('Hrnek', '[{"value": null, "stock": 7}]', '{drevo}',
    pg_temp.product('Hrnek'), 'Popis', 300, 'domaci-dekorace',
    (select slug from public.subcategories where category_slug = 'domaci-dekorace' limit 1),
    '8 cm')$$,
  'all materials and variants of a published product can be replaced'
);
select lives_ok(
  $$delete from public.product_images where product_id = pg_temp.product('Hrnek')
    and sort_order > 1$$,
  'photos can be removed while one is left'
);

-- ---------------------------------------------------------------------------
-- Order of photos (a1)
-- ---------------------------------------------------------------------------
select lives_ok(
  $$select public.sort_product_images(pg_temp.product('Hrnek'),
    (select array_agg(id order by sort_order desc) from public.product_images
     where product_id = pg_temp.product('Hrnek')))$$,
  'the seller changes the order of photos'
);
select results_eq(
  $$select right(split_part(storage_path, '.', 1), 2)::integer from public.product_images
    where product_id = pg_temp.product('Hrnek') order by sort_order$$,
  $$values (2), (1)$$, 'the new order is stored'
);
select throws_ok(
  $$select public.sort_product_images(pg_temp.product('Hrnek'),
    (select array_agg(id) from (select id from public.product_images limit 1) i))$$,
  'PT409', null, 'an incomplete list of photos is refused'
);

-- ---------------------------------------------------------------------------
-- An older incomplete product, hiding and deleting (a1)
-- ---------------------------------------------------------------------------
select lives_ok(
  $$select public.save_product('Older', '[{"stock": 1}]', '{}',
    '22222222-2222-2222-2222-2222222222e1', null, 120, 'sperky', 'prsteny', '1 cm')$$,
  'an older incomplete product can be edited and stays published'
);
select public.set_product_published('22222222-2222-2222-2222-2222222222e1', false);
select throws_ok(
  $$select public.set_product_published('22222222-2222-2222-2222-2222222222e1', true)$$,
  '23514', null, 'once hidden, it must be completed first'
);
reset role;

-- ---------------------------------------------------------------------------
-- Another seller (a2)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a2');
set local role authenticated;
select throws_ok(
  $$select public.save_product('Cizí', '[{"stock": 1}]', '{}', pg_temp.product('Hrnek'))$$,
  'P0002', null, 'a seller cannot save a foreign product'
);
select throws_ok(
  $$select public.set_product_published(pg_temp.product('Hrnek'), false)$$, 'P0002', null,
  'a seller cannot hide a foreign product'
);
select throws_ok(
  $$select public.sort_product_images(pg_temp.product('Hrnek'), '{}')$$, 'P0002', null,
  'a seller cannot sort photos of a foreign product'
);
reset role;

select pg_temp.sign_in('a1');
set local role authenticated;
select lives_ok(
  $$delete from public.products where title = 'Hrnek'$$,
  'a published product can be deleted with everything it has'
);
reset role;
select is_empty(
  $$select 1 from public.product_images$$, 'photos of the deleted product are gone'
);

select * from finish();

rollback;
