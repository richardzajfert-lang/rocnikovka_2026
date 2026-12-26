# Úkol 001: UI základ a veřejné stránky podle návrhu A1

## Cíl

Vytvořit v `apps/web` (Next.js) základ uživatelského rozhraní podle `docs/design/design-system.md` a náhledů `docs/design/mockups/A1-*.png`: tokeny, základní komponenty, stránka `/styleguide` a tři veřejné stránky (homepage, výpis kategorie, detail produktu) na ukázkových datech.

## Kontext

- Rozhodnuto: Next.js, TypeScript strict, Tailwind, Supabase (zatím nepřipojovat k UI), pnpm monorepo. Viz `docs/adr/0001-tech-stack.md`.
- Podklady: `docs/design/design-system.md` (tokeny, komponenty, stavy) a obrázky v `docs/design/mockups/` (web 1440 px, mobil 390 px, filtry na mobilu, komponenty).
- Veškerý text v češtině, vykání. Ceny `1 490 Kč`.
- Fotky zatím nejsou: použij šedé zástupné plochy se správným poměrem stran. Připrav komponentu `Image` tak, aby šla později snadno nahradit skutečnými fotkami ze Supabase Storage.
- Ukázková data dej do `apps/web/src/mock/` (produkty, kategorie, prodejci), vše typované sdílenými typy z `packages/shared`, kde to dává smysl.

## Hotovo, když

1. Tokeny (barvy, písma přes `next/font` se subsetem `latin-ext`, zaoblení, mezery) jsou na jednom místě a komponenty je používají. Žádné pevné hodnoty barev v komponentách.
2. Komponenty: `Button` (primární, vedlejší, na černém, neaktivní), `Chip`, `ProductCard` (včetně stavu oblíbené), `Checkbox`, `Input`, `PriceRange`, `FilterPanel` (web) a `FilterSheet` (mobil), `SortSelect`, `Accordion`, `Gallery` (hlavní fotka + náhledy pod ní), `SellerBlock` (černý, plná šířka), `BlackBlock`, `Header`, `Footer`, `Logo`.
3. `/styleguide` ukazuje všechny komponenty včetně stavů (výchozí, hover, vybrané, neaktivní, chyba).
4. Stránky `/`, `/kategorie/[slug]` (např. `/kategorie/sperky`), `/produkt/[slug]` odpovídají náhledům na šířkách 1440 a 390 a jsou plynulé mezi nimi.
5. Filtry a řazení na výpisu fungují nad ukázkovými daty (stav v URL parametrech). Košík, přihlášení a oblíbené jsou jen vizuální a vedou na stránku „Připravujeme“ (mimo rozsah).
6. Přístupnost: sémantické značky, viditelný focus, kontrast textu minimálně AA, alt texty, ovládání klávesnicí u harmoniky, filtrů a galerie.
7. `pnpm check` projde (format, lint, typecheck, testy). Přidej testy komponent (Vitest) pro logiku filtrů, řazení a formátování ceny. E2E zatím ne.
8. Každá změna ve stylu proti náhledu je vypsána v popisu PR (co a proč).

## Mimo rozsah

Napojení na Supabase, registrace a schvalování prodejců, nahrávání fotek, košík, platby, administrace, překlady do jiných jazyků, SEO a analytika.

## Postup

Nejdřív navrhni plán (soubory, struktura složek, pořadí) a počkej na schválení. Pak pracuj po malých krocích na větvi `feat/ui-zaklad`, po každém kroku `pnpm check`. Nepushuj do `main`, nemerguj PR.
