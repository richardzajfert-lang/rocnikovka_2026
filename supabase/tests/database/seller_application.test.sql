-- pgTAP tests for the seller application. Run with: pnpm db:test
begin;

select plan(28);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

--   a1 = rejected    a2 = approved before the details were required    a3 = applies in the test
--   a4 = rejected and incomplete    d1 = admin
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'rejected@example.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'approved@example.test'),
  ('00000000-0000-0000-0000-0000000000a3', 'new@example.test'),
  ('00000000-0000-0000-0000-0000000000a4', 'incomplete@example.test'),
  ('00000000-0000-0000-0000-0000000000d1', 'admin@example.test');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000d1';

insert into public.seller_profiles
  (id, owner_id, slug, name, description, city, craft, contact_email,
   address_street, address_city, address_postal_code, company_number,
   status, rejection_reason, approved_at)
values
  ('11111111-1111-1111-1111-1111111111a1', '00000000-0000-0000-0000-0000000000a1',
   'rejected-shop', 'Rejected', 'Text', 'Praha', 'keramika', 'rejected@example.test',
   'Dlouhá 1', 'Praha', '11000', '25596641', 'rejected', 'Doplňte popis', null),
  ('11111111-1111-1111-1111-1111111111a2', '00000000-0000-0000-0000-0000000000a2',
   'approved-shop', 'Approved', 'Text', null, null, null,
   null, null, null, null, 'approved', null, now()),
  ('11111111-1111-1111-1111-1111111111a4', '00000000-0000-0000-0000-0000000000a4',
   'incomplete-shop', 'Incomplete', null, null, null, null,
   null, null, null, null, 'rejected', 'Chybí údaje', null);

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || p_user,
                      'role', 'authenticated')::text,
    true
  );
$$;

-- ---------------------------------------------------------------------------
-- Company number (checked as superuser)
-- ---------------------------------------------------------------------------
select lives_ok(
  $$update public.seller_profiles set company_number = '27074358' where slug = 'approved-shop'$$,
  'a valid company number is accepted'
);
select lives_ok(
  $$do $do$
    declare v text;
    begin
      foreach v in array array['00000001', '10000020', '00000051'] loop
        update public.seller_profiles set company_number = v where slug = 'approved-shop';
      end loop;
    end $do$ $$,
  'company numbers with a checksum remainder of 0, 1 and 10 are accepted'
);
select throws_ok(
  $$update public.seller_profiles set company_number = '27074359' where slug = 'approved-shop'$$,
  '23514', null, 'a company number with a wrong checksum is refused'
);
select throws_ok(
  $$update public.seller_profiles set company_number = '2707435' where slug = 'approved-shop'$$,
  '23514', null, 'a short company number is refused'
);
select throws_ok(
  $$update public.seller_profiles set company_number = '2707435x' where slug = 'approved-shop'$$,
  '23514', null, 'a company number with a letter is refused'
);

-- ---------------------------------------------------------------------------
-- Anonymous visitor
-- ---------------------------------------------------------------------------
set local role anon;

select throws_ok(
  $$select address_street from public.seller_profiles$$, '42501', null,
  'anon cannot read the address'
);
select throws_ok(
  $$select company_number from public.seller_profiles$$, '42501', null,
  'anon cannot read the company number'
);
select throws_ok(
  $$select * from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a2')$$,
  '42501', null, 'anon cannot call the function with private details'
);
select throws_ok(
  $$select public.resubmit_seller_application()$$, '42501', null, 'anon cannot reapply'
);

reset role;

-- ---------------------------------------------------------------------------
-- New seller (a3)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a3');
set local role authenticated;

select throws_ok(
  $$insert into public.seller_profiles (owner_id, slug, name)
    values ('00000000-0000-0000-0000-0000000000a3', 'new-shop', 'New')$$,
  '23514', null, 'an incomplete application is refused'
);
select throws_ok(
  $$insert into public.seller_profiles
      (owner_id, slug, name, description, city, craft, contact_email,
       address_street, address_city, address_postal_code)
    values ('00000000-0000-0000-0000-0000000000a3', 'new-shop', 'New', '  ', 'Brno', 'šperky',
            'new@example.test', 'Krátká 2', 'Brno', '60200')$$,
  '23514', null, 'a blank required detail is refused'
);
select throws_ok(
  $$insert into public.seller_profiles
      (owner_id, slug, name, description, city, craft, contact_email,
       address_street, address_city, address_postal_code)
    values ('00000000-0000-0000-0000-0000000000a3', 'new-shop', 'New', 'Text', 'Brno', 'šperky',
            'new@example.test', 'Krátká 2', 'Brno', '602 00')$$,
  '23514', null, 'a postal code with a space is refused'
);
select lives_ok(
  $$insert into public.seller_profiles
      (owner_id, slug, name, description, city, craft, contact_email,
       address_street, address_city, address_postal_code)
    values ('00000000-0000-0000-0000-0000000000a3', 'new-shop', 'New', 'Text', 'Brno', 'šperky',
            'new@example.test', 'Krátká 2', 'Brno', '60200')$$,
  'a complete application without a company number is accepted'
);
select throws_ok(
  $$update public.seller_profiles set description = null where slug = 'new-shop'$$,
  '23514', null, 'a waiting application cannot lose a required detail'
);
select throws_ok(
  $$select public.resubmit_seller_application()$$, 'P0002', null,
  'a waiting application cannot be submitted again'
);
select throws_ok(
  $$select address_street from public.seller_profiles$$, '42501', null,
  'even the owner reads the address only through the function'
);
select is(
  (select address_street || ', ' || address_postal_code || ' ' || address_city
   from public.get_seller_private_details(
     (select id from public.seller_profiles where slug = 'new-shop'))),
  'Krátká 2, 60200 Brno', 'the owner reads their address'
);
select is_empty(
  $$select * from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a1')$$,
  'a user does not get private details of someone else'
);

reset role;

-- ---------------------------------------------------------------------------
-- Approved seller (a2)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a2');
set local role authenticated;

select throws_ok(
  $$select public.resubmit_seller_application()$$, 'P0002', null,
  'an approved seller does not return among the waiting ones'
);
select lives_ok(
  $$update public.seller_profiles set quote = 'Citát' where slug = 'approved-shop'$$,
  'an older approved seller without the new details can edit the profile'
);
select throws_ok(
  $$update public.seller_profiles set description = '' where slug = 'approved-shop'$$,
  '23514', null, 'an approved seller cannot erase a required detail'
);

reset role;

-- ---------------------------------------------------------------------------
-- Rejected sellers (a4 incomplete, a1 complete)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('a4');
set local role authenticated;
select throws_ok(
  $$select public.resubmit_seller_application()$$, '23514', null,
  'an incomplete rejected application cannot be submitted again'
);
reset role;

select pg_temp.sign_in('a1');
set local role authenticated;
select throws_ok(
  $$update public.seller_profiles set status = 'pending' where slug = 'rejected-shop'$$,
  '42501', null, 'the owner cannot change the status directly'
);
select lives_ok(
  $$select public.resubmit_seller_application()$$, 'a rejected seller can apply again'
);
reset role;

select results_eq(
  $$select slug, status::text, rejection_reason from public.seller_profiles
    where slug in ('rejected-shop', 'incomplete-shop') order by slug$$,
  $$values ('incomplete-shop', 'rejected', 'Chybí údaje'), ('rejected-shop', 'pending', null)$$,
  'only the own application waits again, without the old reason'
);

-- ---------------------------------------------------------------------------
-- Admin (d1)
-- ---------------------------------------------------------------------------
select pg_temp.sign_in('d1');
set local role authenticated;
select is(
  (select company_number
   from public.get_seller_private_details('11111111-1111-1111-1111-1111111111a1')),
  '25596641', 'an admin reads the private details'
);
select lives_ok(
  $$select public.review_seller('11111111-1111-1111-1111-1111111111a1', 'approved', now())$$,
  'an admin can approve the repeated application'
);
reset role;

select is(
  (select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  'seller', 'the approved seller gets the role'
);

select * from finish();

rollback;
