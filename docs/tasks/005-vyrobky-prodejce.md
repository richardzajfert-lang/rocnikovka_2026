# Úkol 005: Výrobky a fotky prodejce

Stav: schváleno

## Cíl

Schválený prodejce si na svém účtu přidá výrobek, nahraje k němu fotky, zveřejní ho a později upraví, skryje nebo smaže. Zveřejněný výrobek je hned v katalogu.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                    | Doporučení                                                                                                                                                                      | Odpověď |
| --- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | Schvaluje admin každý výrobek?            | Ne. Schválený prodejce zveřejňuje sám, nevhodný obchod admin pozastaví.                                                                                                         |         |
| 2   | Co je povinné ke zveřejnění?              | Kromě dnešní ceny, podkategorie a rozměrů i popis, aspoň jeden materiál a aspoň jedna fotka. Koncept potřebuje jen název.                                                       |         |
| 3   | Kolik fotek nejvýš?                       | 10 na výrobek. Galerie jich ukazuje 5 v řadě.                                                                                                                                   |         |
| 4   | Upravovat fotky před nahráním?            | Ano, v prohlížeči prodejce: zmenšit na 2400 px delší strany a odstranit skryté údaje. Fotky z telefonu často obsahují polohu, tedy i adresu dílny. Nová závislost není potřeba. |         |
| 5   | Popisky fotek pro nevidomé a vyhledávače? | Nepovinné pole u každé fotky. Když zůstane prázdné, použije se název výrobku jako dnes.                                                                                         |         |
| 6   | Co když materiál v seznamu chybí?         | Seznam (dřevo, hlína, kůže, len, papír, přírodní kámen, stříbro, vlna) zatím neměnit. Pokud chcete některé přidat, napište je sem.                                              |         |
| 7   | Jak výrobek zmizí z nabídky?              | Prodejce ho skryje, nebo trvale smaže po potvrzení. Mazání omezíme, až budou objednávky.                                                                                        |         |
| 8   | Nahrávat i logo obchodu?                  | Teď ne. Logo web zatím nikde neukazuje, patří k veřejnému profilu prodejce (návrh na úkol 006).                                                                                 |         |

## Kontext

- Tabulky výrobků, variant, materiálů a fotek existují i s pravidly přístupu. Zapisovat smí jen schválený prodejce do vlastního obchodu.
- Výrobek je ve čtyřech tabulkách. Při zápisu po jedné by se po chybě uložila jen část, třeba název bez skladu.
- Databáze dnes dovolí zveřejnit výrobek bez popisu, materiálu, fotky i variant.
- Úložiště přijímá JPEG, PNG a WebP do 5 MiB. Složky jsou podle uživatele, počet souborů omezený není.
- Přihlášení je v cookies, které skripty ve stránce nepřečtou, a Server Action standardně přijme nejvýš 1 MB. Fotky proto potřebují vlastní cestu do úložiště.
- Úložiště je veřejné: kdo zná adresu fotky, otevře ji i u konceptu nebo pozastaveného obchodu. Adresy jsou náhodné a uhodnout nejdou.
- Smazání výrobku v databázi smaze i soubory fotek.
- Ukázkové výrobky v lokální databázi žádné fotky nemají.
- „Moje výrobky“ na účtu vede na „Připravujeme“. Pro správu výrobků neexistují náhledy.

## Část 1: databáze (`feat/db-vyrobky-prodejce`)

- Funkce pro uložení výrobku s materiály a variantami najednou: uloží se všechno, nebo nic. Pravidla přístupu platí i uvnitř funkce.
- Funkce pro zveřejnění a skrytí. Zveřejnění zkontroluje úplnost podle rozhodnutí 2 a sloupec `is_published` už nepůjde měnit přímo.
- Zveřejněný výrobek nejde upravit tak, aby přestal být úplný, ani mu odebrat poslední fotku nebo materiál. Nejdřív se musí skrýt.
- Nejvýš 10 fotek na výrobek. Omezení platí i při souběžném nahrávání.
- Poradi fotek u vyrobku bude mozne menit pretazenim myší, prvni fotka bude hlavní.
- Nahrávat do úložiště smí nadále čekající a schválený prodejce, pozastavený a zamítnutý už ne.
- Migrace nesmí selhat na už zveřejněných neúplných výrobcích a nesmí je skrýt.
- pgTAP testy: cizí výrobek, pozastavený prodejce, neúplné zveřejnění, chyba uprostřed ukládání, jedenáctá fotka, odebrání poslední fotky.

## Část 2: výrobky na webu (`feat/vyrobky-prodejce`)

| Stránka              | Obsah                                                                       |
| -------------------- | --------------------------------------------------------------------------- |
| `/ucet/vyrobky`      | vlastní výrobky: fotka, název, cena, sklad a stav (koncept, zveřejněný)     |
| `/ucet/vyrobky/novy` | formulář nového výrobku, po uložení vznikne koncept a otevře se jeho úprava |
| `/ucet/vyrobky/[id]` | úprava údajů, skrytí a smazání                                              |

- Formulář: název, popis, kategorie s podkategorií, cena, rozměry, materiály a sklad. Volitelně jedna volba, například velikost, s hodnotami a skladem u každé.
- Adresa výrobku vznikne z názvu při prvním uložení a při přejmenování se nemění. Formulář na to upozorní.
- Stránky vidí jen schválený prodejce. Ostatní se vrátí na `/ucet`, kde je stav jejich žádosti.
- Zveřejnění přijde až v části 3, protože vyžaduje fotku.

## Část 3: fotky a zveřejnění (`feat/fotky-vyrobku`)

- Na stránce úpravy jde vybrat víc fotek najednou, u každé je vidět průběh a případná chyba. Neúspěšnou fotku jde zkusit znovu bez ztráty ostatních.
- Prohlížeč fotku upraví podle rozhodnutí 4 a pošle ji přímo do úložiště přes jednorázový odkaz, který vydá server přihlášenému prodejci.
- Pořadí fotek se mění tlačítky i myší, aby fungovalo i z klávesnice a na mobilu. K fotce jde doplnit popisek.
- Smazání fotky nebo výrobku smaže i soubory v úložišti.
- Tlačítko „Zveřejnit“ a seznam toho, co ke zveřejnění ještě chybí.
- „Moje výrobky“ na účtu vede na nový seznam.

## Společné požadavky

- Formuláře ověřuje Zod schéma z `packages/shared` na serveru, limity stejné jako v databázi. Konečné slovo má databáze.
- Chyba je textem u pole, vyplněné údaje zůstanou a fokus se přesune na první chybné pole. Vše jde ovládat klávesnicí.
- Vzhled podle `docs/design/design-system.md`, použitelný i na mobilu. Nové komponenty patří na `/styleguide`.
- Protože chybí náhledy, popište zde, jestli chcete vidět snímky před dokončením. Bez odpovědi zpracuji vše rovnou jako u úkolu 004: ______

## Hotovo, když

1. Schválený prodejce přidá výrobek s variantami a fotkami, zveřejní ho a výrobek je hned v katalogu i na detailu.
2. Neúplný výrobek nejde zveřejnit a prodejce vidí, co chybí.
3. Skrytý nebo smazaný výrobek z webu zmizí a jeho adresa vrací 404.
4. Fotka nahraná z telefonu na webu neobsahuje polohu.
5. Prodejce se nedostane k cizím výrobkům ani fotkám, ani přímým voláním API. Pozastavený prodejce nic nezveřejní ani nenahraje.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. `docs/architecture.md` a `CLAUDE.md` odpovídají novému stavu. Nahrávání fotek popisuje nové ADR.

## Mimo rozsah

Logo a veřejný profil prodejce, náhled konceptu, skrytí jednoho výrobku adminem, slevy, více voleb u výrobku, různé ceny variant, úpravy fotek (ořez, otočení), hromadný import, košík a objednávky.

## Produkce (dělá majitel)

- Spustit migraci z části 1.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
