# Architektura (prototyp)

```
apps/web (Next.js)  ──┐
                      ├──►  Supabase  ──►  Postgres (RLS)  +  Storage bucket "media"
apps/mobile (Expo)  ──┘        │
        ▲                      └─ Auth (registrace a přihlášení)
        │
packages/shared (Zod schémata, dotazy na katalog, limity obrázků)
```

## Webová aplikace (`apps/web`)

Veřejné stránky čtou katalog ze Supabase při každém načtení, bez mezipaměti
([ADR 0003](adr/0003-cteni-bez-mezipameti.md)).

| Cesta                                      | Obsah                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------ |
| `/`                                        | Homepage                                                                       |
| `/kategorie/[slug]`                        | Výpis kategorie s filtry, řazením a stránkováním (stav je v URL)               |
| `/produkt/[slug]`                          | Detail produktu                                                                |
| `/novinky`                                 | 48 naposledy zveřejněných výrobků                                              |
| `/vyrobky`                                 | Celá nabídka s výběrem kategorie a řazením (stav je v URL)                     |
| `/hledani`                                 | Výsledky hledání: prodejci a výrobky (dotaz, kategorie, řazení a strana v URL) |
| `/prodejci`                                | Prodejci se zveřejněným výrobkem podle abecedy                                 |
| `/prodejce/[slug]`                         | Profil schváleného prodejce a jeho výrobky                                     |
| `/registrace`, `/prihlaseni`               | Vytvoření účtu a přihlášení                                                    |
| `/zapomenute-heslo`, `/nove-heslo`         | Obnova hesla                                                                   |
| `/overeni`                                 | Cíl odkazů z e-mailů                                                           |
| `/ucet`                                    | Účet přihlášeného, změna hesla, odhlášení                                      |
| `/stat-se-prodejcem`                       | Postup a žádost prodejce                                                       |
| `/ucet/obchod`                             | Logo, fotka dílny a údaje obchodu, opětovné podání žádosti                     |
| `/ucet/vyrobky`                            | Vlastní výrobky schváleného prodejce                                           |
| `/ucet/vyrobky/novy`, `/ucet/vyrobky/[id]` | Přidání výrobku; jeho úprava, fotky, zveřejnění, skrytí a smazání              |
| `/admin/prodejci`                          | Žádosti prodejců podle stavu (jen admin)                                       |
| `/admin/prodejci/[id]`                     | Údaje prodejce, rozhodnutí a jejich historie (jen admin)                       |
| `/pripravujeme`                            | Cíl všeho, co je zatím jen vizuální (košík, oblíbené, podmínky)                |
| `/styleguide`                              | Přehled tokenů a komponent se stavy                                            |

- `src/app/globals.css`: jediné místo s hodnotami barev, zaoblení, velikostí a rozměrů.
- `src/components/`: `ui` (základní prvky), `layout`, `catalog`, `product`, `home`.
- `src/lib/catalog/data.ts`: jediný modul, přes který stránky čtou katalog. Dotazy jsou společné
  s mobilní aplikací, viz níže.
- `src/lib/auth/`: přihlášení ([ADR 0004](adr/0004-prihlaseni.md)). `src/proxy.ts` obnovuje končící
  přihlášení.
- `src/lib/media/`: zpracování fotky v prohlížeči a její nahrání přímo do úložiště
  ([ADR 0005](adr/0005-nahravani-fotek.md)). Používají ho výrobky i obrázky obchodu.
- `src/lib/seller/`: žádost, údaje, logo a fotka dílny prodejce.
- `src/lib/product/`: správa vlastních výrobků. Stránky i akce volají `requireApprovedSeller`.
- `src/lib/admin/`: seznam prodejců, rozhodnutí a jejich historie. Každá stránka i akce administrace
  sama volá `requireAdmin`; kdo není admin, dostane 404. Konečné slovo má databáze.

Výsledky hledání a všechny výrobky vybírá, řadí a stránkuje databáze ([ADR 0006](adr/0006-hledani-v-databazi.md)).
Ve výpisu kategorie platí filtry už v HTML ze serveru, další změny filtruje prohlížeč nad všemi výrobky kategorie. API
vrací nejvýš 1000 řádků, takže před tímto počtem musí filtrování přejít do databázového dotazu.
Fotky smí být jen z bucketu `media` na adrese `NEXT_PUBLIC_SUPABASE_URL` (viz `next.config.ts`).

## Mobilní aplikace (`apps/mobile`)

Aplikace v Expu pro prohlížení nabídky bez přihlášení ([ADR 0007](adr/0007-mobilni-aplikace.md),
spuštění v [mobile-setup.md](mobile-setup.md)). Vzniká po částech podle
[zadání 008](tasks/008-mobilni-aplikace.md).

| Obrazovka                   | Obsah                                                |
| --------------------------- | ---------------------------------------------------- |
| Domů                        | nejnovější výrobky                                   |
| Kategorie, Hledat, Prodejci | zatím jen text, že se připravují                     |
| `/pripravujeme`             | cíl všeho, co je zatím jen vizuální (srdíčka, košík) |

- `src/app/`: obrazovky, cesta souboru je adresa obrazovky (Expo Router).
- `src/theme/tokens.ts`: jediné místo s hodnotami barev, zaoblení a velikostí.
- `src/lib/use-load.ts`: načtení dat při otevření obrazovky, obnovení a chyba.
- `src/lib/supabase.ts`: klient databáze pro nepřihlášeného a adresy fotek.

## Společný katalog (`packages/shared/src/catalog`)

- `queries.ts`: všechny dotazy na veřejný katalog (`@marketplace/shared/catalog-queries`).
- `rows.ts`: převod řádků databáze na sdílené typy a jejich ověření.
- `filters.ts`, `filter-options.ts`, `listing.ts`: filtry, řazení a stav výpisů.
- `samples.ts`: vymyšlená data jen pro `/styleguide` a testy.

## Katalog v databázi

| Tabulka                                    | Obsah                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `categories`, `subcategories`, `materials` | číselníky, plní je migrace                                               |
| `products`                                 | název, popis, cena, podkategorie, rozměry, název volby, datum zveřejnění |
| `product_variants`                         | hodnoty volby a sklad; výrobek bez volby má jednu variantu               |
| `product_materials`                        | materiály výrobku                                                        |
| `product_images`                           | cesty k fotkám v bucketu `media`                                         |

Ukázkové prodejce a výrobky pro lokální vývoj vkládá `supabase/seed.sql`, do produkce nepatří.
Typy v `packages/shared/src/database.types.ts` se po každé migraci generují příkazem `pnpm db:types`;
jejich aktuálnost hlídá CI.

Důvody jsou v [ADR 0002](adr/0002-schema-katalogu.md), postup napojení webu
v [zadání 002](tasks/002-databaze-katalog.md).

## Tok registrace prodejce

1. Uživatel se zaregistruje (Supabase Auth). Trigger vytvoří řádek v `profiles` s rolí `buyer`
   a uloží souhlas s podmínkami.
2. Přihlášený uživatel odešle žádost: vznikne `seller_profiles` se stavem `pending`. Povinné údaje
   vynucuje databáze. Poštovní adresu, IČO a kontaktní e-mail vidí jen majitel a admin (funkce
   `get_seller_private_details`).
3. Admin žádost schválí nebo zamítne funkcí `public.review_seller(...)`. Zamítnutí vyžaduje důvod.
   Funkce dostane i `updated_at`, které admin viděl, a když se žádost mezitím změnila, skončí
   chybou (HTTP 409). Každé rozhodnutí se uloží do `seller_reviews`, historii čte jen admin.
   Při schválení se uživateli nastaví role `seller`. Zamítnutý prodejce údaje opraví a žádost pošle
   znovu funkcí `public.resubmit_seller_application()`, čas odeslání je v `submitted_at`.
   Zamítnutím schváleného prodejce se jeho obchod pozastaví: zmizí z webu i s výrobky.
4. Schválený prodejce ukládá výrobek i s materiály a variantami funkcí `public.save_product(...)`
   (uloží se vše, nebo nic) a fotky nahrává do bucketu `media` do složky `<id uživatele>/`.
   Zveřejňuje a skrývá funkcí `public.set_product_published(...)`, která ověří úplnost. Zveřejněný
   výrobek pak úplný zůstává, hlídají to triggery.
5. Veřejnost vidí jen schválené prodejce a zveřejněné produkty (to vynucuje RLS v databázi).

## Kdo co smí

| Role                | Čtení                                                  | Zápis                                       |
| ------------------- | ------------------------------------------------------ | ------------------------------------------- |
| Nepřihlášený        | schválení prodejci, zveřejněné produkty a jejich fotky | nic                                         |
| Přihlášený uživatel | vlastní profil a vlastní žádost prodejce               | vlastní jméno, jednu žádost prodejce        |
| Prodejce (pending)  | vlastní profil prodejce                                | úprava vlastního profilu, nahrání souborů   |
| Prodejce (approved) | totéž + vlastní nezveřejněné produkty                  | produkty a fotky ve vlastním obchodě        |
| Admin               | všichni prodejci a historie rozhodnutí                 | schvalování a zamítání přes `review_seller` |

Pravidla jsou v `supabase/migrations/` a testovaná v `supabase/tests/database/`.

## Dále (mimo prototyp)

Platby a provize (Stripe Connect), košík a objednávky, moderace obsahu (nahlášení, blokace),
vydání mobilní aplikace v obchodech, e-mailová oznámení o schválení.
