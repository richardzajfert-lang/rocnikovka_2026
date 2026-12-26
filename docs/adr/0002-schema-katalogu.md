# ADR 0002: Schéma katalogu

- Stav: přijato
- Datum: 2026-12-26

## Kontext

Veřejné stránky potřebují cenu, kategorii, materiály, rozměry, varianty a sklad. Katalog má později
sloužit i objednávkám a mobilní aplikaci. Zadání: `docs/tasks/002-databaze-katalog.md`.

## Rozhodnutí

- **Sklad je u varianty** (`product_variants`), ne u výrobku. Výrobek bez volby má jednu variantu
  s prázdnou hodnotou. Výrobek má nejvýš jednu volbu a všechny varianty stejnou cenu.
- **Cena je celé číslo v Kč včetně DPH** (`price_czk`).
- **Kategorie, podkategorie a materiály jsou tabulky** s klíčem `slug`, který je i v URL. Plní je
  migrace, klienti je jen čtou. Výrobek odkazuje na dvojici kategorie a podkategorie, takže nejde
  uložit neplatná kombinace.
- **Slug výrobku tvoří databáze** z názvu při vložení a prodejce ho nemůže změnit, aby odkazy
  zůstaly platné i po přejmenování výrobku.
- **Koncept smí být neúplný.** Cenu, podkategorii a rozměry u zveřejněného výrobku vynucuje CHECK.
- **Kontaktní e-mail prodejce není veřejný.** Sloupec nemá právo čtení, majitel a admin ho čtou
  funkcí `get_seller_contact_email`.
- **Fotky a logo musí ležet ve složce prodejce**, kontroluje to databáze.

## Důsledky

- Z `seller_profiles` nejde číst `select *`, dotaz musí sloupce vyjmenovat. Nový sloupec je veřejný
  až po výslovném povolení.
- Zveřejněný výrobek nemusí mít popis, materiál, variantu ani fotku. Databáze to nehlídá a web s tím
  musí počítat; výrobek bez varianty je vyprodaný.
- Materiály jsou zatím i v `packages/shared` (`MATERIAL_LABELS`), sjednotí se při napojení webu.
- Různé ceny variant nebo více voleb u výrobku by znamenaly novou migraci.
