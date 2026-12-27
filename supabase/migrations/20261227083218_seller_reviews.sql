-- Seller reviews: time of the application, history of decisions, safer public.review_seller().

-- ---------------------------------------------------------------------------
-- When the application was last sent. Clients have no insert or update grant for it.
-- ---------------------------------------------------------------------------
alter table public.seller_profiles add column submitted_at timestamptz;

-- Copies created_at. A plain UPDATE would change updated_at and fail on older incomplete
-- applications (seller_profiles_application_complete_check is not valid for them).
alter table public.seller_profiles
  alter column submitted_at type timestamptz using created_at;

alter table public.seller_profiles
  alter column submitted_at set default now(),
  alter column submitted_at set not null;

grant select (submitted_at) on public.seller_profiles to authenticated;

create or replace function public.resubmit_seller_application()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.seller_profiles
  set status = 'pending', rejection_reason = null, submitted_at = now()
  where owner_id = (select auth.uid()) and status = 'rejected';

  if not found then
    raise exception 'no rejected application' using errcode = 'P0002';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- seller_reviews: history of decisions. Written only by public.review_seller().
-- ---------------------------------------------------------------------------
create table public.seller_reviews (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.seller_profiles (id) on delete cascade,
  -- Null when the admin's account no longer exists.
  reviewed_by uuid references public.profiles (id) on delete set null,
  decision public.seller_status not null check (decision <> 'pending'),
  reason text check (char_length(reason) <= 1000),
  created_at timestamptz not null default now(),
  constraint seller_reviews_reason_required_check check ((decision = 'rejected') = (reason is not null))
);

create index seller_reviews_seller_id_idx on public.seller_reviews (seller_id, created_at);

alter table public.seller_reviews enable row level security;

create policy seller_reviews_select_admin on public.seller_reviews
  for select to authenticated
  using ((select public.is_admin()));

revoke all on public.seller_reviews from anon, authenticated;
grant select on public.seller_reviews to authenticated;

-- ---------------------------------------------------------------------------
-- Admin decision. Rejecting an approved seller suspends the shop.
-- p_updated_at is the updated_at the admin saw: a decision about data that changed since then
-- is refused. PostgREST turns the code PT409 into HTTP 409 Conflict.
-- ---------------------------------------------------------------------------
drop function public.review_seller(uuid, public.seller_status, text);

create function public.review_seller(
  p_seller_id uuid,
  p_status public.seller_status,
  p_updated_at timestamptz,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seller public.seller_profiles;
  v_reason text;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_status is null or p_status = 'pending' then
    raise exception 'a review must approve or reject' using errcode = '22023';
  end if;

  if p_status = 'rejected' then
    v_reason := nullif(btrim(p_reason, E' \t\r\n'), '');
    if v_reason is null then
      raise exception 'a rejection needs a reason' using errcode = '22023';
    end if;
  end if;

  -- The lock makes a simultaneous edit or review wait, so the check below stays true.
  select * into v_seller from public.seller_profiles where id = p_seller_id for update;
  if not found then
    raise exception 'seller not found' using errcode = 'P0002';
  end if;

  if v_seller.updated_at is distinct from p_updated_at then
    raise exception 'the seller has changed since it was read' using errcode = 'PT409';
  end if;

  if v_seller.status = p_status then
    raise exception 'the seller already has this status' using errcode = '22023';
  end if;

  update public.seller_profiles
  set status = p_status,
      rejection_reason = v_reason,
      approved_at = case when p_status = 'approved' then coalesce(approved_at, now())
                         else approved_at end
  where id = p_seller_id;

  insert into public.seller_reviews (seller_id, reviewed_by, decision, reason)
  values (p_seller_id, (select auth.uid()), p_status, v_reason);

  if p_status = 'approved' then
    update public.profiles set role = 'seller' where id = v_seller.owner_id and role = 'buyer';
  end if;
end;
$$;

revoke all on function public.review_seller(uuid, public.seller_status, timestamptz, text)
  from public, anon, authenticated;
grant execute on function public.review_seller(uuid, public.seller_status, timestamptz, text)
  to authenticated;
