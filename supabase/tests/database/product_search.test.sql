-- pgTAP tests for the search and the publication date. Run with: pnpm db:test
begin;

select plan(48);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

--   a1, a3 = approved sellers    a2 = approved, no product    c1 = suspended    d1 = admin
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-0000000000' || u)::uuid, u || '@example.test'
from unnest(array['a1', 'a2', 'a3', 'c1', 'd1']) u;
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';

insert into public.seller_profiles
  (id, owner_id, slug, name, description, city, craft, contact_email,
   address_street, address_city, address_postal_code, status, approved_at, rejection_reason)
select ('11111111-1111-1111-1111-1111111111' || u)::uuid,
  ('00000000-0000-0000-0000-0000000000' || u)::uuid, 'shop-' || u, n, 'Text', c, f,
  'tajny@example.test', 'Tajná 1', 'Tajnov', '11000', s::public.seller_status, a, r
from (values
  ('a1', 'Keramika Lída', 'Brno', 'nádobí', 'approved', now(), null),
  ('a2', 'Keramika bez výrobků', 'Brno', 'nádobí', 'approved', now(), null),
  ('a3', 'Atelier Měsíc', 'Praha', 'šperky a keramika', 'approved', now(), null),
  ('c1', 'Keramika pozastavená', 'Brno', 'nádobí', 'rejected', now(), 'Pozastaveno')
) v(u, n, c, f, s, a, r);

insert into public.products
  (seller_id, title, slug, description, is_published, price_czk, category_slug, subcategory_slug,
   dimensions, published_at)
select ('11111111-1111-1111-1111-1111111111' || u)::uuid, t, g, d, p, x, c, sc, '1 cm', a
from (values
  ('a1', 'Keramický hrnek Ráno', 'hrnek', 'Točený na kruhu', true, 690,
   'domaci-dekorace', 'keramika', timestamptz '2026-01-03'),
  ('a1', 'Čajová sada', 'sada', 'Konvice a dva hrnky', true, 1500,
   'domaci-dekorace', 'keramika', timestamptz '2026-01-05'),
  ('a3', 'Prsten Větvička', 'vetvicka', 'Jemný a lehký', true, 900,
   'sperky', 'prsteny', timestamptz '2026-01-04'),
  ('a3', 'Prsten Dub', 'dub', 'Vyřezaný ručně', true, 400,
   'sperky', 'prsteny', timestamptz '2026-01-01'),
  ('a3', 'Náušnice 100% list_1', 'list', 'Lehké', true, 500,
   'sperky', 'nausnice', timestamptz '2026-01-02'),
  ('a1', 'Tajný hrnek', 'koncept', 'Koncept', false, null, null, null, null),
  ('c1', 'Pozastavený hrnek', 'pozastaveny', 'Text', true, 100,
   'domaci-dekorace', 'keramika', timestamptz '2026-01-06')
) v(u, t, g, d, p, x, c, sc, a);

insert into public.product_materials (product_id, material_slug)
select id, case slug when 'vetvicka' then 'stribro' when 'dub' then 'drevo' else 'hlina' end
from public.products;

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_user,
                      'role', 'authenticated')::text,
    true
  );
$$;

create function pg_temp.find(p_query text) returns text language sql as $$
  select array_to_string(slugs, ',') from public.search_products(p_query, p_sort => 'relevance');
$$;

-- ---------------------------------------------------------------------------
-- A visitor searches products
-- ---------------------------------------------------------------------------
set local role anon;

select is(pg_temp.find('větvička'), 'vetvicka', 'finds a word of the title');
select is(pg_temp.find('vetvicka'), 'vetvicka', 'the accents do not matter');
select is(pg_temp.find('VĚTVIČKA'), 'vetvicka', 'the letter case does not matter');
select is(pg_temp.find('větv'), 'vetvicka', 'the beginning of a word is enough');
select is(pg_temp.find('tvička'), '', 'the middle of a word is not enough');
select is(pg_temp.find('hrnky'), 'hrnek,sada',
  'another ending matches, and the title comes before the description');
select is(pg_temp.find('konvice'), 'sada', 'finds a word of the description');
select is(pg_temp.find('Lída'), 'sada,hrnek', 'finds products by the name of the seller');
select is(pg_temp.find('stříbro'), 'vetvicka', 'finds products by the material');
select is(pg_temp.find('šperky'), 'vetvicka,list,dub', 'finds products by the category');
select is(pg_temp.find('nausnic'), 'list', 'finds products by the subcategory and the title');
select is(pg_temp.find('stříbrný prsten'), 'vetvicka', 'every word has to match');
select is(pg_temp.find('prsten hrnek'), '', 'words of two different products find nothing');
select is(pg_temp.find('prsten z dubu'), 'dub', 'a preposition is left out');
select is(pg_temp.find('  prsten,,dub! '), 'dub', 'punctuation is left out');

-- Special characters
select is(pg_temp.find('%'), '', 'a percent sign is not a wildcard');
select is(pg_temp.find('_'), '', 'an underscore is not a wildcard');
select is(pg_temp.find('prst.*'), 'vetvicka,dub', 'a regular expression is only a text');
select lives_ok($$select pg_temp.find('(''"\[{+?|^$')$$, 'broken syntax does not fail');
select is(pg_temp.find(''), '', 'an empty text finds nothing');
select is(pg_temp.find('z'), '', 'a single letter finds nothing');
select is(pg_temp.find('100 list 1'), 'list', 'a one-digit word is left out');
select is(pg_temp.find('100'), 'list', 'finds a number');
select lives_ok($$select pg_temp.find(repeat('hrnek ', 20000))$$, 'a very long text is cut');

-- Hidden things
select is(pg_temp.find('tajný'), '', 'a draft is not found');
select is(pg_temp.find('pozastavený'), '', 'a product of a suspended seller is not found');
select is(pg_temp.find('tajnov'), '', 'private details of a seller are not searched');

-- Listing
select is(
  (select array_to_string(slugs, ',') from public.search_products()),
  'sada,vetvicka,hrnek,list,dub', 'lists all products from the last published'
);
select is(
  (select array_to_string(slugs, ',') from public.search_products(p_sort => 'price_asc')),
  'dub,list,hrnek,vetvicka,sada', 'sorts from the cheapest'
);
select is(
  (select array_to_string(slugs, ',') from public.search_products(p_sort => 'price_desc')),
  'sada,vetvicka,hrnek,list,dub', 'sorts from the most expensive'
);
select is(
  (select array_to_string(slugs, ',') from public.search_products(p_sort => 'title')),
  'sada,hrnek,list,dub,vetvicka', 'sorts by the title the Czech way'
);
select results_eq(
  $$select total, page, slugs, categories
    from public.search_products(p_category => 'sperky', p_page => 2, p_page_size => 2)$$,
  $$values (3, 2, array['dub'], array['domaci-dekorace', 'sperky'])$$,
  'gives a page of a category, the total and all categories'
);
select results_eq(
  $$select total, page, slugs from public.search_products(p_page => 99, p_page_size => 2)$$,
  $$values (5, 3, array['dub'])$$, 'a page behind the end becomes the last one'
);
select results_eq(
  $$select total, page, slugs from public.search_products('nic', p_page => -5)$$,
  $$values (0, 1, '{}'::text[])$$, 'no result is still one row'
);

-- ---------------------------------------------------------------------------
-- A visitor searches sellers
-- ---------------------------------------------------------------------------
select is(public.search_sellers('keramika'), array['shop-a1', 'shop-a3'],
  'the name comes before the craft; no suspended seller, none without products');
select is(public.search_sellers('lida'), array['shop-a1'], 'finds a seller without accents');
select is(public.search_sellers('praha'), array['shop-a3'], 'finds a seller by the city');
select is(public.search_sellers('keramika', 1), array['shop-a1'], 'keeps the limit');
select is(public.search_sellers('tajnov'), '{}', 'the private address is not searched');
select is(public.search_sellers('%'), '{}', 'a percent sign finds no seller');

-- ---------------------------------------------------------------------------
-- Signed-in users: RLS shows them more, the search does not
-- ---------------------------------------------------------------------------
reset role;
select pg_temp.sign_in('a1');
set local role authenticated;
select is(pg_temp.find('tajný'), '', 'a seller does not find an own draft');
select throws_ok(
  $$update public.products set published_at = now() where slug = 'hrnek'$$,
  '42501', null, 'a seller cannot change the publication date'
);
select throws_ok(
  $$insert into public.products (seller_id, title, published_at)
    values ('11111111-1111-1111-1111-1111111111a1', 'Nový', now())$$,
  '42501', null, 'a seller cannot choose the publication date'
);

reset role;
select pg_temp.sign_in('d1');
set local role authenticated;
select is(pg_temp.find('pozastavený'), '', 'an admin does not find suspended products');

-- ---------------------------------------------------------------------------
-- Publication date (as superuser)
-- ---------------------------------------------------------------------------
reset role;
select is(
  (select published_at from public.products where slug = 'koncept'), null, 'a draft has no date'
);
update public.products
set is_published = true, price_czk = 1, category_slug = 'sperky', subcategory_slug = 'prsteny',
    created_at = '2020-01-01'
where slug = 'koncept';
select is(
  (select slugs[1] from public.search_products()), 'koncept',
  'an old draft published now is the newest product'
);
update public.products set is_published = false where slug = 'hrnek';
update public.products set is_published = true where slug = 'hrnek';
select is(
  (select published_at from public.products where slug = 'hrnek'), timestamptz '2026-01-03',
  'publishing again keeps the first date'
);
select throws_ok(
  $$update public.products set published_at = null, is_published = true where slug = 'hrnek';
    alter table public.products disable trigger products_set_published_at;
    update public.products set published_at = null where slug = 'hrnek'$$,
  '23514', null, 'a published product always has the date'
);

select * from finish();
rollback;
