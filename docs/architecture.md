# Architektura (prototyp)

```
apps/web (Next.js)  ──┐
                      ├──►  Supabase  ──►  Postgres (RLS)  +  Storage bucket "media"
apps/mobile (Expo)  ──┘        │
        ▲                      └─ Auth (registrace a přihlášení)
        │
packages/shared (Zod schémata, limity obrázků)
```

## Webová aplikace (`apps/web`)

Veřejné stránky zatím běží nad ukázkovými daty a nejsou napojené na Supabase.

| Cesta               | Obsah                                                             |
| ------------------- | ----------------------------------------------------------------- |
| `/`                 | Homepage                                                          |
| `/kategorie/[slug]` | Výpis kategorie s filtry, řazením a stránkováním (stav je v URL)  |
| `/produkt/[slug]`   | Detail produktu                                                   |
| `/pripravujeme`     | Cíl všeho, co je zatím jen vizuální (košík, přihlášení, oblíbené) |
| `/styleguide`       | Přehled tokenů a komponent se stavy                               |

- `src/app/globals.css`: jediné místo s hodnotami barev, zaoblení, velikostí a rozměrů.
- `src/components/`: `ui` (základní prvky), `layout`, `catalog`, `product`, `home`.
- `src/lib/catalog/data.ts`: jediný modul, který čte ukázková data ze `src/mock/`. Při napojení
  na Supabase se nahradí jeho funkce, stránky zůstanou.
- Sdílené typy katalogu a formátování cen jsou v `packages/shared`.

Filtrování běží v prohlížeči nad všemi výrobky kategorie. Až jich budou stovky, patří do
databázového dotazu. Pro fotky je nutné povolit adresu úložiště v `next.config.ts`.

## Katalog v databázi

| Tabulka                                    | Obsah                                                      |
| ------------------------------------------ | ---------------------------------------------------------- |
| `categories`, `subcategories`, `materials` | číselníky, plní je migrace                                 |
| `products`                                 | název, popis, cena, podkategorie, rozměry, název volby     |
| `product_variants`                         | hodnoty volby a sklad; výrobek bez volby má jednu variantu |
| `product_materials`                        | materiály výrobku                                          |
| `product_images`                           | cesty k fotkám v bucketu `media`                           |

Ukázkové prodejce a výrobky pro lokální vývoj vkládá `supabase/seed.sql`, do produkce nepatří.
Typy v `packages/shared/src/database.types.ts` se po každé migraci generují příkazem `pnpm db:types`;
jejich aktuálnost hlídá CI.

Důvody jsou v [ADR 0002](adr/0002-schema-katalogu.md), postup napojení webu
v [zadání 002](tasks/002-databaze-katalog.md).

## Tok registrace prodejce

1. Uživatel se zaregistruje (Supabase Auth). Trigger vytvoří řádek v `profiles` s rolí `buyer`.
2. Přihlášený uživatel odešle žádost: vznikne `seller_profiles` se stavem `pending`.
3. Admin žádost schválí nebo zamítne funkcí `public.review_seller(...)`. Při schválení se
   uživateli nastaví role `seller`.
4. Schválený prodejce vytváří produkty a nahrává fotky do bucketu `media` do složky
   `<id uživatele>/`.
5. Veřejnost vidí jen schválené prodejce a zveřejněné produkty (to vynucuje RLS v databázi).

## Kdo co smí

| Role                | Čtení                                                  | Zápis                                       |
| ------------------- | ------------------------------------------------------ | ------------------------------------------- |
| Nepřihlášený        | schválení prodejci, zveřejněné produkty a jejich fotky | nic                                         |
| Přihlášený uživatel | vlastní profil a vlastní žádost prodejce               | vlastní jméno, jednu žádost prodejce        |
| Prodejce (pending)  | vlastní profil prodejce                                | úprava vlastního profilu, nahrání loga      |
| Prodejce (approved) | totéž + vlastní nezveřejněné produkty                  | produkty a fotky ve vlastním obchodě        |
| Admin               | všichni prodejci                                       | schvalování a zamítání přes `review_seller` |

Pravidla jsou v `supabase/migrations/` a testovaná v `supabase/tests/database/`.

## Dále (mimo prototyp)

Platby a provize (Stripe Connect), košík a objednávky, moderace obsahu (nahlášení, blokace),
mobilní aplikace, e-mailová oznámení o schválení.
