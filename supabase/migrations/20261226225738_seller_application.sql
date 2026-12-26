-- Seller application: required details, private postal address and company number, reapplying.

-- ---------------------------------------------------------------------------
-- New private columns. They have no select grant, only
-- public.get_seller_private_details() returns them.
-- ---------------------------------------------------------------------------
alter table public.seller_profiles
  add column address_street text check (char_length(address_street) between 1 and 150),
  -- The public `city` may be a region, so the town of the address is separate.
  add column address_city text check (char_length(address_city) between 1 and 100),
  add column address_postal_code text check (address_postal_code ~ '^[0-9]{5}$'),
  -- Czech company number: 8 digits, the last one is a checksum.
  add column company_number text
    constraint seller_profiles_company_number_check check (
      case when company_number ~ '^[0-9]{8}$' then
        right(company_number, 1)::integer = (11 - (
          8 * substr(company_number, 1, 1)::integer
          + 7 * substr(company_number, 2, 1)::integer
          + 6 * substr(company_number, 3, 1)::integer
          + 5 * substr(company_number, 4, 1)::integer
          + 4 * substr(company_number, 5, 1)::integer
          + 3 * substr(company_number, 6, 1)::integer
          + 2 * substr(company_number, 7, 1)::integer
        ) % 11) % 10
      else company_number is null end
    );

grant insert (address_street, address_city, address_postal_code, company_number)
  on public.seller_profiles to authenticated;
grant update (address_street, address_city, address_postal_code, company_number)
  on public.seller_profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Required details
-- ---------------------------------------------------------------------------
-- An application waiting for a review must be complete. NOT VALID: rows from before this
-- migration are not checked until they change, and they can still be approved or rejected.
alter table public.seller_profiles
  add constraint seller_profiles_application_complete_check check (
    status <> 'pending'
    or num_nulls(
      nullif(btrim(description), ''),
      nullif(btrim(city), ''),
      nullif(btrim(craft), ''),
      nullif(btrim(contact_email), ''),
      nullif(btrim(address_street), ''),
      nullif(btrim(address_city), ''),
      address_postal_code
    ) = 0
  ) not valid;

-- After the review a seller may change the details, but not erase a required one.
create function public.keep_required_seller_details()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (nullif(btrim(new.description), '') is null and old.description is not null)
    or (nullif(btrim(new.city), '') is null and old.city is not null)
    or (nullif(btrim(new.craft), '') is null and old.craft is not null)
    or (nullif(btrim(new.contact_email), '') is null and old.contact_email is not null)
    or (nullif(btrim(new.address_street), '') is null and old.address_street is not null)
    or (nullif(btrim(new.address_city), '') is null and old.address_city is not null)
    or (new.address_postal_code is null and old.address_postal_code is not null)
  then
    raise exception 'required seller details cannot be erased' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke all on function public.keep_required_seller_details() from public, anon, authenticated;

create trigger seller_profiles_keep_required_details
  before update on public.seller_profiles
  for each row execute function public.keep_required_seller_details();

-- ---------------------------------------------------------------------------
-- Reading the private details: the owner and admins only
-- ---------------------------------------------------------------------------
drop function public.get_seller_contact_email(uuid);

create function public.get_seller_private_details(p_seller_id uuid)
returns table (
  contact_email text,
  address_street text,
  address_city text,
  address_postal_code text,
  company_number text
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.contact_email, s.address_street, s.address_city, s.address_postal_code,
         s.company_number
  from public.seller_profiles s
  where s.id = p_seller_id
    and (s.owner_id = (select auth.uid()) or public.is_admin());
$$;

revoke all on function public.get_seller_private_details(uuid) from public, anon, authenticated;
grant execute on function public.get_seller_private_details(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Reapplying after a rejection. It takes no id: it only ever touches the caller's application.
-- ---------------------------------------------------------------------------
create function public.resubmit_seller_application()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.seller_profiles
  set status = 'pending', rejection_reason = null
  where owner_id = (select auth.uid()) and status = 'rejected';

  if not found then
    raise exception 'no rejected application' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.resubmit_seller_application() from public, anon, authenticated;
grant execute on function public.resubmit_seller_application() to authenticated;
