-- pgTAP tests for the logo and the workshop photo of a seller. Run with: pnpm db:test
begin;

select plan(17);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

--   a1 = approved    a2 = approved, somebody else    b1 = pending
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'one@example.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'two@example.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'pending@example.test');

insert into public.seller_profiles
  (id, owner_id, slug, name, contact_email, status, approved_at,
   description, city, craft, address_street, address_city, address_postal_code)
select
  ('11111111-1111-1111-1111-1111111111' || k)::uuid,
  ('00000000-0000-0000-0000-0000000000' || k)::uuid,
  'shop-' || k, 'Shop ' || k, k || '@example.test', s::public.seller_status,
  case when s = 'approved' then now() end,
  'Text', 'Praha', 'keramika', 'Dlouhá 1', 'Praha', '11000'
from (values ('a1', 'approved'), ('a2', 'approved'), ('b1', 'pending')) as v (k, s);

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_user,
                      'role', 'authenticated')::text,
    true
  );
$$;

-- ---------------------------------------------------------------------------
-- An approved seller
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a1');
set local role authenticated;

select lives_ok(
  $$update public.seller_profiles
    set logo_path = '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333301.jpg',
        workshop_path = '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333302.jpg'
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  'a seller sets the logo and the workshop photo'
);
select is(
  (select workshop_path from public.seller_profiles where slug = 'shop-a1'),
  '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333302.jpg',
  'the workshop photo is stored'
);
select throws_ok(
  $$update public.seller_profiles
    set workshop_path = '00000000-0000-0000-0000-0000000000a2/33333333-3333-3333-3333-333333333303.jpg'
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  '23514', null, 'a workshop photo from a foreign folder is refused'
);
select throws_ok(
  $$update public.seller_profiles
    set workshop_path = '00000000-0000-0000-0000-0000000000a1/photo.jpg'
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  '23514', null, 'a workshop photo must have the agreed file name'
);
select throws_ok(
  $$update public.seller_profiles
    set workshop_path = '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333304.svg'
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  '23514', null, 'a workshop photo must be a JPEG, PNG or WebP'
);
select throws_ok(
  $$update public.seller_profiles set workshop_path = ''
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  '23514', null, 'an empty path is refused, a missing photo is null'
);

-- Row level security hides the foreign row from the update, so nothing happens.
update public.seller_profiles
set logo_path = '00000000-0000-0000-0000-0000000000a2/33333333-3333-3333-3333-333333333305.jpg',
    workshop_path = '00000000-0000-0000-0000-0000000000a2/33333333-3333-3333-3333-333333333306.jpg'
where slug = 'shop-a2';
select is(
  (select logo_path from public.seller_profiles where slug = 'shop-a2'),
  null, 'a seller cannot set the logo of a foreign shop'
);
select is(
  (select workshop_path from public.seller_profiles where slug = 'shop-a2'),
  null, 'a seller cannot set the workshop photo of a foreign shop'
);

-- ---------------------------------------------------------------------------
-- A seller waiting for the review
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('b1');
select lives_ok(
  $$update public.seller_profiles
    set workshop_path = '00000000-0000-0000-0000-0000000000b1/33333333-3333-3333-3333-333333333307.jpg'
    where owner_id = '00000000-0000-0000-0000-0000000000b1'$$,
  'a waiting seller sets the workshop photo'
);
select is(
  (select workshop_path from public.seller_profiles where slug = 'shop-b1'),
  '00000000-0000-0000-0000-0000000000b1/33333333-3333-3333-3333-333333333307.jpg',
  'a waiting seller reads their own workshop photo'
);
select is(
  (select workshop_path from public.seller_profiles where slug = 'shop-a1'),
  '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333302.jpg',
  'a signed-in user reads the workshop photo of an approved shop'
);

-- ---------------------------------------------------------------------------
-- A visitor
-- ---------------------------------------------------------------------------
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;

select is(
  (select workshop_path from public.seller_profiles where slug = 'shop-a1'),
  '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333302.jpg',
  'a visitor reads the workshop photo of an approved shop'
);
select is(
  (select logo_path from public.seller_profiles where slug = 'shop-a1'),
  '00000000-0000-0000-0000-0000000000a1/33333333-3333-3333-3333-333333333301.jpg',
  'a visitor reads the logo of an approved shop'
);
select is(
  (select count(workshop_path) from public.seller_profiles where slug = 'shop-b1'),
  0::bigint, 'a visitor does not see the workshop photo of a waiting shop'
);
select throws_ok(
  $$update public.seller_profiles set workshop_path = null where slug = 'shop-a1'$$,
  '42501', null, 'a visitor cannot change the workshop photo'
);

-- ---------------------------------------------------------------------------
-- Removing the photo
-- ---------------------------------------------------------------------------
reset role;
select pg_temp.sign_in('a1');
set local role authenticated;
select lives_ok(
  $$update public.seller_profiles set logo_path = null, workshop_path = null
    where owner_id = '00000000-0000-0000-0000-0000000000a1'$$,
  'a seller removes both images'
);
select is(
  (select count(*) from public.seller_profiles
   where slug = 'shop-a1' and logo_path is null and workshop_path is null),
  1::bigint, 'the images are gone'
);

reset role;
select * from finish();
rollback;
