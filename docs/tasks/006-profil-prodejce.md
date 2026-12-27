# Úkol 006: Veřejný profil prodejce

Stav: schváleno

## Cíl

Návštěvník si otevře profil prodejce s jeho příběhem a všemi výrobky a najde přehled všech prodejců. Prodejce si k obchodu nahraje logo a fotku dílny.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                      | Doporučení                                                                                                                    | Odpověď |
| --- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | Jaké obrázky prodejce nahrává?              | Dva nepovinné: logo (v návrzích kruh) a fotku dílny (v návrzích na kartách prodejců). Bez nich zůstane šedá plocha jako dnes. |         |
| 2   | Jaké budou adresy?                          | Přehled `/prodejci`, profil `/prodejce/atelier-stribro`. Část za lomítkem si prodejce zvolil v žádosti a nemění se.           |         |
| 3   | Ukazovat prodejce bez zveřejněného výrobku? | V přehledu a na homepage ne. Jeho profil na přímé adrese funguje a napíše, že výrobky připravuje.                             |         |
| 4   | V jakém pořadí budou prodejci v přehledu?   | Podle abecedy. Na homepage zůstanou nejdéle prodávající jako dnes.                                                            |         |
| 5   | Mají být na profilu filtry výrobků?         | Ne. Výrobky od nejnovějšího, 24 na stránku.                                                                                   |         |
| 6   | Kdy může prodejce obrázky nahrát?           | Hned po odeslání žádosti, admin je uvidí při posuzování. Zamítnutý nebo pozastavený až po novém odeslání.                     |         |
| 7   | Co s tlačítkem „Napsat tvůrci“?             | Zatím nechat na „Připravujeme“. Zprávy jsou samostatný úkol a e-mail prodejce zveřejňovat nechceme.                           |         |

## Kontext

- Odkazy na prodejce už na webu jsou (menu, homepage, detail výrobku), všechny vedou na „Připravujeme“.
- Veřejné údaje prodejce (název, místo, obor, popis, motto, rok schválení a počet výrobků) web číst umí. Poštovní adresa, IČO a e-mail zůstávají soukromé.
- Databáze má sloupec pro logo, web ho ale nečte ani neplní. Místo pro fotku dílny chybí.
- Na homepage se dnes může dostat i prodejce bez výrobků.
- Nahrávání fotek výrobků je hotové, i se zmenšením a odstraněním polohy ([ADR 0005](../adr/0005-nahravani-fotek.md)). U fotky dílny je odstranění polohy obzvlášť důležité.
- Existují návrhy bloku tvůrce na detailu výrobku a karty prodejce na homepage. Pro profil a přehled návrhy chybí.

## Část 1: databáze (`feat/db-fotka-dilny`)

- Nový sloupec pro fotku dílny v `seller_profiles` se stejnými pravidly, jako má logo: jen soubor z vlastní složky, čte ho každý, kdo vidí prodejce.
- pgTAP testy: cizí složka, cizí obchod, čtení nepřihlášeným.

## Část 2: nahrávání obrázků (`feat/logo-prodejce`)

- Na `/ucet/obchod` jde u loga i fotky dílny obrázek nahrát, vyměnit a odebrat. Průběh a chyby fungují jako u fotek výrobků.
- Obrázek se nahraje stejnou cestou jako fotky výrobků. Společné části se použijí znovu, nevznikne druhé řešení.
- Náhled ukáže přesně ten výřez, který uvidí návštěvník.
- Po výměně nebo odebrání se smaže starý soubor.
- Admin vidí obrázky na stránce posouzení prodejce. Když je žadatel mezitím vymění, rozhodnutí se odmítne stejně jako u ostatních údajů.

## Část 3: profil a přehled (`feat/profil-prodejce`)

| Stránka            | Obsah                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `/prodejci`        | karty prodejců jako na homepage, 24 na stránku                                                                            |
| `/prodejce/[slug]` | černý blok tvůrce (logo, název, místo, obor, popis, počet výrobků, od kdy prodává), motto, fotka dílny a výrobky prodejce |

- Na profil vedou karty prodejců, blok tvůrce a název prodejce na detailu výrobku. Na přehled vedou „Prodejci“ v menu a „Všichni prodejci“ na homepage.
- Logo a fotka dílny se objeví všude, kde je dnes šedá plocha.
- Neexistující, neschválený nebo pozastavený prodejce vrací 404.
- Schválený prodejce má na svém účtu odkaz na svůj profil.
- Obě stránky mají vlastní titulek a popis pro vyhledávače.

## Společné požadavky

- Veřejné stránky čtou databázi při každém načtení jako nepřihlášený návštěvník, jen přes `apps/web/src/lib/catalog/data.ts`.
- Vzhled podle `docs/design/design-system.md`, od 390 do 1440 px. Nové komponenty patří na `/styleguide`. Ovládání klávesnicí funguje.
- Snímky před dokončením neukazuji, zpracuji vše rovnou jako u úkolů 004 a 005.

## Hotovo, když

1. Prodejce nahraje logo a fotku dílny a obojí je hned vidět na jeho profilu, v přehledu i u jeho výrobků.
2. Návštěvník se z výrobku dostane na profil prodejce a odtud na jeho další výrobky.
3. Pozastavený prodejce z přehledu zmizí a jeho profil vrací 404.
4. Uložené obrázky neobsahují polohu a po výměně nezůstane v úložišti starý soubor.
5. Prodejce nezmění obrázky cizího obchodu, ani přímým voláním API.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. `docs/architecture.md` a `CLAUDE.md` odpovídají novému stavu.

## Mimo rozsah

Zprávy prodejci, hodnocení, sledování prodejce, hledání, stránka „Novinky“, filtry na profilu, více fotek dílny, odkazy na sociální sítě a výběr výřezu obrázku.

## Produkce (dělá majitel)

- Spustit migraci z části 1 dřív, než se nasadí web z části 2.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
