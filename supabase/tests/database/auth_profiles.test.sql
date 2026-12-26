-- pgTAP tests for profiles created at sign-up. Run with: pnpm db:test
begin;

select plan(6);

-- The local sample data (supabase/seed.sql) is removed; the final rollback brings it back.
delete from auth.users;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'with-terms@example.test',
   '{"terms_version": "2026-12", "role": "admin"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'without-terms@example.test', null);

select is(
  (select terms_version from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  '2026-12', 'the accepted version of the terms is recorded'
);
select isnt(
  (select terms_accepted_at from public.profiles
   where id = '00000000-0000-0000-0000-0000000000a1'),
  null, 'the time of the consent is recorded'
);
select is(
  (select terms_accepted_at from public.profiles
   where id = '00000000-0000-0000-0000-0000000000a2'),
  null, 'no consent is recorded without a version'
);
select is(
  (select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  'buyer', 'the role is not taken from the sign-up data'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', '00000000-0000-0000-0000-0000000000a1', 'role', 'authenticated')::text,
  true
);
set local role authenticated;

select is(
  (select count(*) from public.profiles), 1::bigint, 'a user sees only their own profile'
);
select throws_ok(
  $$update public.profiles set terms_version = 'other', terms_accepted_at = now()$$,
  '42501', null, 'a user cannot change the recorded consent'
);

reset role;

select * from finish();

rollback;
