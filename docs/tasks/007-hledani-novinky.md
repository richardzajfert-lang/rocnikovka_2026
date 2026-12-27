# Úkol 007: Hledání, novinky a všechny výrobky

Stav: schváleno

## Cíl

Návštěvník najde výrobek nebo prodejce přes pole v hlavičce, prohlédne si nejnovější výrobky a celou nabídku. Tyto odkazy přestanou vést na „Připravujeme“.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                            | Doporučení                                                                                                                                                                                                                   | Odpověď |
| --- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | V čem se hledá?                                   | Název výrobku, prodejce, materiál, kategorie a popis. Shoda v názvu je ve výsledcích nejvýš, shoda jen v popisu nejníž.                                                                                                      |         |
| 2   | Musí se dotaz přesně shodovat?                    | Ne. Na háčcích, čárkách a velikosti písmen nezáleží. U delších slov se odpustí odlišná koncovka, takže „hrnky“ najdou i „hrnek“. Občas se tím ukáže i méně přesný výsledek, ten bude níž. Překlepy uprostřed slova zatím ne. |         |
| 3   | Co když návštěvník zadá víc slov?                 | Výrobek musí odpovídat všem: „stříbrný prsten“ neukáže všechny prsteny.                                                                                                                                                      |         |
| 4   | Jak ukázat nalezené prodejce?                     | Nad výrobky, nejvýš tři karty. Jen prodejci se zveřejněným výrobkem, stejně jako v přehledu.                                                                                                                                 |         |
| 5   | Co jsou „Novinky“?                                | 48 naposledy zveřejněných výrobků. Časové omezení, například 30 dní, by teď na začátku nechávalo stránku prázdnou.                                                                                                           |         |
| 6   | Co když prodejce výrobek skryje a znovu zveřejní? | Počítá se první zveřejnění, jinak by se skrýváním dalo dostat zpátky nahoru.                                                                                                                                                 |         |
| 7   | Jaké budou adresy?                                | `/hledani?q=prsten`, `/novinky` a `/vyrobky`.                                                                                                                                                                                |         |
| 8   | Mají mít nové stránky filtry jako kategorie?      | Zatím jen výběr kategorie a řazení. Materiál, prodejce a cena zůstanou ve výpisu kategorie.                                                                                                                                  |         |

## Kontext

- Pole hledání v hlavičce je zatím jen vizuální. Na „Připravujeme“ vedou také „Novinky“ v menu a na homepage „Všechny výrobky“, „Zobrazit novinky“, „Zobrazit všechny“ a dlaždice „Vše“.
- „Nejnovější“ se dnes všude řadí podle založení konceptu. Výrobek rozepsaný před měsícem a zveřejněný dnes by tak nebyl mezi novinkami nahoře. Datum zveřejnění databáze neukládá.
- Postgres nemá podporu českého skloňování, proto zjednodušení v bodě 2. Odstranění háčků a čárek už databáze používá pro adresy výrobků.
- Výpis kategorie načte všechny výrobky a filtruje je v prohlížeči, API ale vrací nejvýš 1000 řádků. Nové stránky ukazují celou nabídku, proto vybírá, řadí a stránkuje databáze.
- Návrhy pro tyto stránky chybí.

## Část 1: databáze (`feat/db-hledani`)

- Datum prvního zveřejnění u výrobku. Doplní ho databáze při zveřejnění a prodejce ho nemůže změnit. Už zveřejněné výrobky dostanou datum založení, přesnější údaj není.
- Funkce pro hledání výrobků podle bodů 1 až 3, s výběrem kategorie, řazením, stránkováním a celkovým počtem. Obdobná funkce pro prodejce.
- Obě funkce ukazují jen to, co smí vidět nepřihlášený návštěvník. Koncepty, pozastavené obchody ani soukromé údaje prodejců nejdou najít.
- pgTAP testy: diakritika, koncovky, více slov, pořadí výsledků, zvláštní znaky v dotazu (`%`, `_`, uvozovky), koncepty a pozastavení prodejci, datum zveřejnění.

## Část 2: hledání (`feat/hledani`)

- Pole v hlavičce na počítači i mobilu otevře `/hledani`. Funguje i bez JavaScriptu a na stránce výsledků zůstane v poli hledaný text.
- Stránka ukáže počet výsledků, nalezené prodejce, výběr kategorie, řazení (nejdřív podle shody) a výrobky po 24 na stránku. Vše je v adrese, takže výsledek jde poslat odkazem.
- Prázdný dotaz vyzve k zadání textu. Když se nic nenajde, stránka nabídne kategorie a všechny výrobky.
- Dotaz má nejvýš 100 znaků. Stránka výsledků se neindexuje ve vyhledávačích.

## Část 3: novinky a všechny výrobky (`feat/novinky`)

| Stránka    | Obsah                                                     |
| ---------- | --------------------------------------------------------- |
| `/novinky` | 48 naposledy zveřejněných výrobků, 24 na stránku          |
| `/vyrobky` | celá nabídka s výběrem kategorie a řazením, 24 na stránku |

- Všechny odkazy z kontextu vedou na nové stránky.
- Řazení „nejnovější“ se podle data zveřejnění řídí všude: na homepage, v kategorii i na profilu prodejce.
- Obě stránky mají vlastní titulek a popis pro vyhledávače.

## Společné požadavky

- Stránky čtou databázi při každém načtení jako nepřihlášený návštěvník, jen přes `apps/web/src/lib/catalog/data.ts`.
- Vzhled podle `docs/design/design-system.md`, od 390 do 1440 px. Použijí se hotové karty, stránkování a řazení. Nové komponenty patří na `/styleguide`. Ovládání klávesnicí funguje.
- Snímky před dokončením neukazuji, zpracuji vše rovnou. Pokud je chcete vidět, napište to sem: ______

## Hotovo, když

1. „sperky“, „Šperky“ i „ŠPERKY“ najdou totéž a „hrnky“ najdou „Keramický hrnek Ráno“.
2. Hledání názvu obchodu ukáže prodejce i jeho výrobky.
3. Koncept, výrobek pozastaveného prodejce ani soukromý údaj nejde najít, ani přímým voláním API.
4. Koncept založený dřív a zveřejněný dnes je v novinkách první. Skrytí a nové zveřejnění jeho pořadí nezmění.
5. Z menu ani z homepage nevede na „Připravujeme“ žádný odkaz na výrobky.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. `docs/architecture.md` a `CLAUDE.md` odpovídají novému stavu.

## Mimo rozsah

Našeptávač při psaní, oprava překlepů, synonyma, historie a statistika hledání, další filtry na nových stránkách, přesun filtrů kategorie do databáze, oblíbené a zprávy prodejci.

## Produkce (dělá majitel)

- Spustit migraci z části 1 dřív, než se nasadí web z části 2.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
