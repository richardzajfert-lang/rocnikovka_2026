# ADR 0006: Hledání dělají funkce v databázi

- Stav: přijato
- Datum: 2026-12-27

## Kontext

Hledání a stránka se všemi výrobky (zadání 007) pracují s celou nabídkou. Výpis kategorie filtruje
v prohlížeči nad všemi výrobky kategorie, to by tady narazilo na limit API 1000 řádků. Postgres nemá
podporu českého skloňování.

## Rozhodnutí

- Funkce `search_products` vybere, seřadí a rozdělí výrobky na stránky. Vrací jen jejich adresy
  (`slug`), celkový počet a kategorie s výsledkem. `search_sellers` vrací adresy prodejců.
- Funkce běží s právy volajícího a podmínky zveřejnění mají zapsané i samy, protože majitel a admin
  smí číst víc než návštěvník.
- Text i dotaz se převedou na malá písmena bez diakritiky. Slovo dotazu musí být začátkem slova
  v textu. U slov od čtyř písmen se odpustí odlišná koncovka, taková shoda má nižší váhu.
- Výsledek musí odpovídat všem slovům. Jednopísmenná slova a běžné předložky se vynechají.
- Datum prvního zveřejnění (`products.published_at`) doplňuje databáze a dál ho nemění.

## Důsledky

- Není potřeba žádná služba navíc. Mobilní aplikace použije stejné funkce.
- Měkčení a změny uvnitř slova hledání nepozná: „kůže“ nenajde „kožený“. Pomáhá, že se hledá i v názvu
  materiálu a kategorie.
- Hledání prochází všechny zveřejněné výrobky. Při 5000 výrobcích s popisem trvalo na vývojovém
  počítači 0,7 až 1,2 s. Než jich tolik bude, je potřeba ukládat upravený text a přidat index.
