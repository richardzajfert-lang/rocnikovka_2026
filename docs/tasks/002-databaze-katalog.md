# Úkol 002: Databáze katalogu a napojení webu

Stav: hotovo (PR #13, #14, #15)

## Cíl

Doplnit do databáze vše, co potřebují veřejné stránky z úkolu 001, a nahradit ukázková data v kódu webu daty ze Supabase. Vzhled stránek se nemění.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                            | Doporučení                                                                                   | Odpověď        |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------- |
| 1   | Vést sklad u výrobku, nebo u každé varianty?      | U každé varianty (45 cm: 2 ks, 50 cm: 0 ks). Změna až po zavedení objednávek by byla pracná. | u varianty     |
| 2   | Přidat závislost `@supabase/supabase-js`?         | Ano, je to oficiální knihovna Supabase. Je potřeba až v části 3.                             | ano            |
| 3   | Skrýt veřejnosti kontaktní e-mail prodejce?       | Ano. Dnes ho u schválených prodejců přečte kdokoli, web ho nezobrazuje.                      | ano            |
| 4   | Jsou v produkční databázi už nějaké výrobky?      | Pokud ano, migrace s nimi musí počítat (nové povinné údaje, slugy).                          | nejsou         |
| 5   | Co ukázat na homepage místo ručně vybraných kusů? | Nejnovější zveřejněné výrobky. Ruční výběr až s administrací.                                | dle doporučení |

## Kontext

- Tabulka `products` má jen prodejce, název, popis a stav zveřejnění. Chybí slug, cena, kategorie, materiály, rozměry, varianty a sklad.
- V `seller_profiles` chybí město, obor, citát a datum schválení (pro „prodává od“).
- Kategorie a materiály existují jen v kódu (`apps/web/src/mock/`, `packages/shared/src/catalog.ts`).
- Mezera v pravidlech: prodejce může ke svému výrobku zapsat cestu k fotce z cizí složky v bucketu `media`.
- Data pro stránky čte jediný modul `apps/web/src/lib/catalog/data.ts`.

## Část 1: schéma a pravidla přístupu (`feat/db-katalog`)

Nová migrace, stávající se neupravuje.

| Tabulka             | Změna                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `categories`        | nová: slug, název, popis, pořadí                                                                      |
| `subcategories`     | nová: kategorie, slug, název, pořadí                                                                  |
| `materials`         | nová: slug, název, pořadí                                                                             |
| `products`          | přidat: slug, cena v celých Kč včetně DPH, podkategorie, rozměry, název volby (např. „Délka řetízku“) |
| `product_materials` | nová: vazba výrobku a materiálu                                                                       |
| `product_variants`  | nová: výrobek, hodnota volby, sklad, pořadí. Výrobek bez volby má jednu variantu.                     |
| `seller_profiles`   | přidat: město, obor, citát, datum schválení                                                           |
| `product_images`    | cesta musí ležet ve složce prodejce a mít tvar `<user id>/<uuid>.<ext>`                               |

Pravidla:

- Koncept smí být neúplný. Zveřejněný výrobek musí mít cenu, podkategorii a rozměry.
- Slug výrobku vytvoří databáze z názvu (bez diakritiky, při shodě s příponou) a dál se nemění.
- Datum schválení nastavuje jen `review_seller`, prodejce ho změnit nemůže.
- Číselníky (kategorie, podkategorie, materiály) veřejnost jen čte. Naplní je migrace, protože jsou potřeba i v produkci.
- Materiály a varianty jsou vidět, právě když je vidět jejich výrobek. Zapisuje je jen schválený prodejce u vlastních výrobků.
- Každá nová tabulka má zapnuté RLS, výslovná oprávnění a pgTAP testy čtení i zápisu.
- Limity v `packages/shared` odpovídají omezením v databázi.
- Rozhodnutí o schématu zapsat do `docs/adr/0002-schema-katalogu.md`.

## Část 2: ukázková data a typy (`feat/db-ukazkova-data`)

- Převést 7 prodejců a 45 výrobků do `supabase/seed.sql`. Slouží jen pro lokální vývoj, do produkce nepatří.
- Přidat příkaz `pnpm db:types`, který vygeneruje typy TypeScriptu z lokální databáze.
- V CI kontrolovat, že jsou vygenerované typy aktuální.

## Část 3: napojení webu (`feat/web-supabase`)

- Vyměnit vnitřek `data.ts` za dotazy do Supabase. Odpovědi ověřovat Zod schématy.
- Na detailu ukazovat sklad vybrané varianty; vyprodaná varianta nejde koupit.
- Určit, jak dlouho se stránky drží v mezipaměti a kdy se nový výrobek objeví na webu.
- Povolit adresu úložiště v `images.remotePatterns`. Výrobek bez fotky má dál šedou plochu.
- Upravit CI, protože build bude potřebovat běžící lokální databázi.
- Zrušit plná srdíčka, dokud nebude přihlášení.
- Odstranit `apps/web/src/mock/` a aktualizovat `docs/architecture.md` a `docs/local-setup.md`.

## Hotovo, když

1. `pnpm db:reset` vytvoří databázi s číselníky a ukázkovými daty.
2. `pnpm db:test` a `pnpm check` projdou a CI je zelené u každého PR.
3. Nepřihlášený návštěvník vidí jen zveřejněné výrobky schválených prodejců, včetně materiálů, variant a fotek.
4. Prodejce nemůže měnit cizí výrobky, slug, stav ani datum schválení, ani použít fotku z cizí složky.
5. Homepage, výpis a detail vypadají stejně jako po úkolu 001, kromě změn popsaných výše.
6. Neexistující kategorie a výrobek dál vracejí 404.

## Mimo rozsah

Registrace a přihlášení na webu, administrace, nahrávání fotek, košík, objednávky, platby, oblíbené a hledání. Filtrování zůstává v prohlížeči, do databáze se přesune, až budou v kategorii stovky výrobků.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
