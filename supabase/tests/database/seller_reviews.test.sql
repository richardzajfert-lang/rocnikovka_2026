-- pgTAP tests for seller reviews by an admin. Run with: pnpm db:test
begin;

select plan(29);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

--   a1 = waiting seller    a2 = approved seller with a product    d1 = admin
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'waiting@example.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'approved@example.test'),
  ('00000000-0000-0000-0000-0000000000d1', 'admin@example.test');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';

-- now() is the same in the whole transaction, so older times are given here.
insert into public.seller_profiles
  (id, owner_id, slug, name, description, city, craft, contact_email,
   address_street, address_city, address_postal_code, status, approved_at,
   submitted_at, updated_at)
values
  ('11111111-1111-1111-1111-1111111111a1', '00000000-0000-0000-0000-0000000000a1',
   'waiting-shop', 'Waiting', 'Text', 'Praha', 'keramika', 'waiting@example.test',
   'Dlouhá 1', 'Praha', '11000', 'pending', null, '2026-01-01Z', '2026-01-02Z'),
  ('11111111-1111-1111-1111-1111111111a2', '00000000-0000-0000-0000-0000000000a2',
   'approved-shop', 'Approved', 'Text', 'Brno', 'šperky', 'approved@example.test',
   'Krátká 2', 'Brno', '60200', 'approved', '2026-01-03Z', '2026-01-01Z', '2026-01-03Z');

insert into public.products
  (seller_id, title, is_published, price_czk, category_slug, subcategory_slug, dimensions)
values
  ('11111111-1111-1111-1111-1111111111a2', 'Ring', true, 100, 'sperky', 'prsteny', '1 cm');

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_user,
                      'role', 'authenticated')::text,
    true
  );
$$;

-- ---------------------------------------------------------------------------
-- Anonymous visitor
-- ---------------------------------------------------------------------------
set local role anon;
select throws_ok(
  $$select * from public.seller_reviews$$, '42501', null, 'anon cannot read the history'
);
select throws_ok(
  $$select submitted_at from public.seller_profiles$$, '42501', null,
  'anon cannot read when an application was sent'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', '2026-01-02Z')$$,
  '42501', null, 'anon cannot review'
);
select is(
  (select count(*) from public.products), 1::bigint, 'the approved shop has a public product'
);
reset role;

-- ---------------------------------------------------------------------------
-- Admin (d1): refused decisions
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('d1');
set local role authenticated;

select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'rejected', '2026-01-02Z')$$,
  '22023', null, 'a rejection without a reason is refused'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'rejected', '2026-01-02Z',
    E' \n\t ')$$,
  '22023', null, 'a rejection with a blank reason is refused'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'rejected', '2026-01-02Z',
    repeat('a', 1001))$$,
  '23514', null, 'a reason over 1000 characters is refused'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'pending', '2026-01-02Z')$$,
  '22023', null, 'a review cannot return an application among the waiting ones'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', '2026-01-01Z')$$,
  'PT409', null, 'a decision about older data is refused'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', null)$$,
  'PT409', null, 'a decision without the time of the data is refused'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a2', 'approved', '2026-01-03Z')$$,
  '22023', null, 'an approved seller cannot be approved again'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-111111111100', 'approved', '2026-01-02Z')$$,
  'P0002', null, 'an unknown seller is refused'
);
select is_empty(
  $$select * from public.seller_reviews$$, 'refused decisions are not in the history'
);
select throws_ok(
  $$insert into public.seller_reviews (seller_id, decision)
    values ('11111111-1111-1111-1111-1111111111a1', 'approved')$$,
  '42501', null, 'even an admin cannot write the history directly'
);
reset role;

-- ---------------------------------------------------------------------------
-- An edit during the review
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a1');
set local role authenticated;
select throws_ok(
  $$update public.seller_profiles set submitted_at = '2020-01-01Z' where slug = 'waiting-shop'$$,
  '42501', null, 'the applicant cannot change when the application was sent'
);
update public.seller_profiles set description = 'Changed' where slug = 'waiting-shop';
reset role;

select pg_temp.sign_in('d1');
set local role authenticated;
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', '2026-01-02Z')$$,
  'PT409', null, 'an application edited during the review is not approved'
);
select lives_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'rejected', now(),
    E' Doplňte popis\n')$$,
  'an admin rejects the current application with a reason'
);

-- ---------------------------------------------------------------------------
-- Suspending the approved shop (a2)
-- ---------------------------------------------------------------------------
select lives_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a2', 'rejected', '2026-01-03Z',
    'Nevhodný obsah')$$,
  'an admin suspends an approved shop'
);
select results_eq(
  $$select seller_id, reviewed_by, decision::text, reason
    from public.seller_reviews order by seller_id$$,
  $$values
    ('11111111-1111-1111-1111-1111111111a1'::uuid, '00000000-0000-0000-0000-0000000000d1'::uuid,
     'rejected', 'Doplňte popis'),
    ('11111111-1111-1111-1111-1111111111a2'::uuid, '00000000-0000-0000-0000-0000000000d1'::uuid,
     'rejected', 'Nevhodný obsah')$$,
  'the history records who decided, how and why'
);
reset role;

-- No user, otherwise the admin's claims would still apply to the anonymous role.
select set_config('request.jwt.claims', '', true);
set local role anon;
select is_empty(
  $$select id from public.seller_profiles$$, 'the suspended shop is not public'
);
select is_empty(
  $$select id from public.products$$, 'products of the suspended shop are not public'
);
reset role;

select pg_temp.sign_in('a2');
set local role authenticated;
select throws_ok(
  $$insert into public.products (seller_id, title)
    values ('11111111-1111-1111-1111-1111111111a2', 'Another')$$,
  '42501', null, 'a suspended seller cannot add products'
);
reset role;

-- ---------------------------------------------------------------------------
-- Applying again (a1)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a1');
set local role authenticated;
select is_empty(
  $$select * from public.seller_reviews$$, 'a seller does not see the history'
);
select is(
  (select rejection_reason from public.seller_profiles where slug = 'waiting-shop'),
  'Doplňte popis', 'the seller sees the reason of the last rejection'
);
select throws_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', now())$$,
  '42501', null, 'a seller cannot approve themselves'
);
select public.resubmit_seller_application();
select is(
  (select submitted_at from public.seller_profiles where slug = 'waiting-shop'),
  now(), 'applying again records a new time'
);
reset role;

select pg_temp.sign_in('d1');
set local role authenticated;
select is(
  (select reason from public.seller_reviews
   where seller_id = '11111111-1111-1111-1111-1111111111a1'),
  'Doplňte popis', 'the admin still sees the previous reason'
);
select lives_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', now())$$,
  'the repeated application can be approved'
);
reset role;

delete from auth.users where id = '00000000-0000-0000-0000-0000000000d1';
select is(
  (select count(*) from public.seller_reviews where reviewed_by is null), 3::bigint,
  'the history stays after the admin account is deleted'
);

select * from finish();

rollback;
