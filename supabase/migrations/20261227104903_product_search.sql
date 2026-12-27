-- Search in products and sellers, and the date when a product was first published.

-- ---------------------------------------------------------------------------
-- products.published_at: the first publication. Clients have no insert or update grant for it.
-- ---------------------------------------------------------------------------
alter table public.products add column published_at timestamptz;

-- The real date of older products is unknown; the creation date is the closest one. A plain
-- UPDATE would change updated_at.
alter table public.products
  alter column published_at type timestamptz using case when is_published then created_at end;

alter table public.products
  add constraint products_published_at_check check (not is_published or published_at is not null);

create index products_published_at_idx on public.products (published_at desc) where is_published;

-- Hiding a product and publishing it again keeps the date, so nobody returns to the top this way.
create function public.set_product_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.published_at := now();
  return new;
end;
$$;

revoke all on function public.set_product_published_at() from public, anon, authenticated;

create trigger products_set_published_at
  before insert or update on public.products
  for each row when (new.is_published and new.published_at is null)
  execute function public.set_product_published_at();

-- ---------------------------------------------------------------------------
-- Text helpers. They work only with their arguments, so everybody may call them.
-- ---------------------------------------------------------------------------
-- Words of a-z and 0-9 separated by single spaces: "Šperky, 45 cm" -> "sperky 45 cm".
create function public.normalize_search_text(p_text text)
returns text
language sql
stable
set search_path = ''
as $$
  select btrim(regexp_replace(
    lower(extensions.unaccent('extensions.unaccent'::regdictionary, p_text)),
    '[^a-z0-9]+', ' ', 'g'
  ));
$$;

-- Words that every result has to match. One-letter words and common prepositions are left out.
create function public.get_search_words(p_query text)
returns text[]
language sql
stable
set search_path = ''
as $$
  select coalesce(array_agg(word), '{}')
  from (
    select distinct word
    from regexp_split_to_table(public.normalize_search_text(left(p_query, 100)), ' ') as word
    where length(word) > 1
      and word <> all (array['do', 'ke', 'na', 'od', 'po', 'pro', 've', 'za', 'ze', 'se'])
    limit 10
  ) words;
$$;

-- 2 = a word of the text starts with p_word, 1 = it differs only in the ending, 0 = no match.
-- Postgres has no Czech stemming, so the last letters of longer words are ignored:
-- "hrnky" -> hrn + at most 4 letters, which is also "hrnek". Both arguments are normalized,
-- so they hold no special characters of a regular expression.
create function public.match_search_word(p_text text, p_word text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_text ~ ('(^| )' || p_word) then 2
    when p_word ~ '[0-9]' or length(p_word) < 4 then 0
    when p_text ~ (
      '(^| )' || left(p_word, case when length(p_word) = 4 then 3 else -2 end)
      || '[a-z]{0,4}( |$)'
    ) then 1
    else 0
  end;
$$;

revoke all on function public.normalize_search_text(text) from public, anon, authenticated;
revoke all on function public.get_search_words(text) from public, anon, authenticated;
revoke all on function public.match_search_word(text, text) from public, anon, authenticated;
grant execute on function public.normalize_search_text(text) to anon, authenticated;
grant execute on function public.get_search_words(text) to anon, authenticated;
grant execute on function public.match_search_word(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- One page of published products. Always returns one row.
--   p_query     null = all products; a text without any usable word finds nothing
--   p_sort      relevance | newest | price_asc | price_desc | title; anything else = newest
--   page        p_page moved inside the list
--   categories  all categories with a result, whatever p_category is
-- SECURITY INVOKER. The conditions are written out too, because RLS shows drafts to their owner.
-- ---------------------------------------------------------------------------
create function public.search_products(
  p_query text default null,
  p_category text default null,
  p_sort text default 'newest',
  p_page integer default 1,
  p_page_size integer default 24
)
returns table (total integer, page integer, slugs text[], categories text[])
language sql
stable
set search_path = ''
as $$
  with matching as (
    select p.slug, p.title, p.price_czk, p.category_slug, p.published_at, m.score
    from public.products p
    join public.seller_profiles s on s.id = p.seller_id and s.status = 'approved'
    join public.categories c on c.slug = p.category_slug
    join public.subcategories sc
      on sc.category_slug = p.category_slug and sc.slug = p.subcategory_slug
    cross join lateral (
      select
        public.normalize_search_text(p.title) as title,
        public.normalize_search_text(s.name) as seller,
        public.normalize_search_text(concat_ws(' ', c.name, sc.name, (
          select string_agg(mt.name, ' ')
          from public.product_materials pm
          join public.materials mt on mt.slug = pm.material_slug
          where pm.product_id = p.id
        ))) as labels,
        public.normalize_search_text(coalesce(p.description, '')) as description
      where p_query is not null
      union all
      select null, null, null, null where p_query is null
    ) t
    cross join lateral (
      select coalesce(sum(w.score), 0) as score, bool_and(w.score > 0) as matches
      from (
        select greatest(
          (array[0, 8, 10])[public.match_search_word(t.title, word) + 1],
          (array[0, 5, 6])[public.match_search_word(t.seller, word) + 1],
          (array[0, 3, 4])[public.match_search_word(t.labels, word) + 1],
          (array[0, 1, 2])[public.match_search_word(t.description, word) + 1]
        ) as score
        from unnest(public.get_search_words(p_query)) as word
      ) w
    ) m
    where p.is_published and (p_query is null or m.matches)
  ),
  listed as (
    select * from matching where p_category is null or category_slug = p_category
  ),
  size as (
    select least(greatest(coalesce(p_page_size, 24), 1), 100) as page_size
  ),
  summary as (
    select n.total, z.page_size,
      least(greatest(coalesce(p_page, 1), 1),
            greatest((n.total + z.page_size - 1) / z.page_size, 1)) as page
    from (select count(*)::integer as total from listed) n, size z
  ),
  ranked as (
    select slug, row_number() over (
      order by
        case when p_sort = 'relevance' then score end desc,
        case when p_sort = 'price_asc' then price_czk end,
        case when p_sort = 'price_desc' then price_czk end desc,
        case when p_sort = 'title' then title end collate "cs-x-icu",
        published_at desc,
        slug
    ) as position
    from listed
  )
  select
    y.total,
    y.page,
    coalesce((
      select array_agg(r.slug order by r.position)
      from ranked r
      where r.position > (y.page - 1)::bigint * y.page_size
        and r.position <= y.page::bigint * y.page_size
    ), '{}'),
    coalesce((select array_agg(distinct m.category_slug) from matching m), '{}')
  from summary y;
$$;

revoke all on function public.search_products(text, text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.search_products(text, text, text, integer, integer)
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Slugs of approved sellers with a published product, the best match first. Searches the name,
-- craft and city. SECURITY INVOKER.
-- ---------------------------------------------------------------------------
create function public.search_sellers(p_query text, p_limit integer default 3)
returns text[]
language sql
stable
set search_path = ''
as $$
  select coalesce(array_agg(f.slug order by f.score desc, f.approved_at, f.slug), '{}')
  from (
    select s.slug, s.approved_at, m.score
    from public.seller_profiles s
    cross join lateral (
      select sum(w.score) as score, bool_and(w.score > 0) as matches
      from (
        select greatest(
          (array[0, 8, 10])[
            public.match_search_word(public.normalize_search_text(s.name), word) + 1],
          (array[0, 3, 4])[
            public.match_search_word(
              public.normalize_search_text(concat_ws(' ', s.craft, s.city)), word) + 1]
        ) as score
        from unnest(public.get_search_words(p_query)) as word
      ) w
    ) m
    where s.status = 'approved'
      and m.matches
      and exists (
        select 1 from public.products p where p.seller_id = s.id and p.is_published
      )
    order by m.score desc, s.approved_at, s.slug
    limit least(greatest(coalesce(p_limit, 3), 1), 24)
  ) f;
$$;

revoke all on function public.search_sellers(text, integer) from public, anon, authenticated;
grant execute on function public.search_sellers(text, integer) to anon, authenticated;
