-- Consent with the terms given at sign-up: which version and when.
-- Both stay null for accounts created without the web form (Studio, seed, direct API calls).
alter table public.profiles
  add column terms_version text check (char_length(terms_version) between 1 and 20),
  add column terms_accepted_at timestamptz,
  add constraint profiles_terms_complete_check
    check ((terms_version is null) = (terms_accepted_at is null));

-- Neither column has an update grant, so users cannot change their record.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_terms text := nullif(left(new.raw_user_meta_data ->> 'terms_version', 20), '');
begin
  -- The role is NEVER taken from user-supplied metadata.
  insert into public.profiles (id, display_name, terms_version, terms_accepted_at)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 100),
    v_terms,
    case when v_terms is not null then now() end
  );
  return new;
end;
$$;
