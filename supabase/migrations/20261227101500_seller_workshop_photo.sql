-- Photo of the seller's workshop, shown on seller cards and the public profile.
-- The same rules as logo_path: a file from the owner's folder, readable with the shop.
alter table public.seller_profiles
  add column workshop_path text
    constraint seller_profiles_workshop_folder_check check (
      workshop_path ~ '^[^/]+/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp)$'
      and split_part(workshop_path, '/', 1) = owner_id::text
    );

grant select (workshop_path) on public.seller_profiles to anon, authenticated;
grant insert (workshop_path) on public.seller_profiles to authenticated;
grant update (workshop_path) on public.seller_profiles to authenticated;
