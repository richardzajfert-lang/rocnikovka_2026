# Úkol 004: Administrace žádostí prodejců

Stav: schváleno

## Cíl

Admin na webu vidí žádosti prodejců, otevře si jejich údaje a schválí je, nebo zamítne s důvodem. Dnes to jde jen SQL příkazem v Supabase Studiu.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                                       | Doporučení                                                                                            | Odpověď |
| --- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------- |
| 1   | Je důvod zamítnutí povinný?                                  | Ano. Dnes ho databáze nevyžaduje a žadatel by nevěděl, co opravit.                                    |         |
| 2   | Ukládat historii rozhodnutí?                                 | Ano: kdo, kdy, jak a proč. Dnes se důvod při novém odeslání smaže, takže admin neví, co minule vytkl. |         |
| 3   | Může admin pozastavit už schválený obchod?                   | Ano, s povinným důvodem. Obchod i výrobky zmizí z webu a prodejce může požádat znovu.                 |         |
| 4   | Musí se znovu schvalovat, když prodejce změní název a popis? | Ne. Změny platí hned a nevhodný obchod admin pozastaví.                                               |         |
| 5   | Co uvidí na adrese administrace někdo jiný než admin?        | Nepřihlášený přihlášení, ostatní běžnou stránku 404.                                                  |         |
| 6   | Kdo přidělí roli admina?                                     | Jen majitel SQL příkazem. Na webu to nepůjde.                                                         |         |
| 7   | Poslat žadateli e-mail o výsledku?                           | Zatím ne, výsledek vidí na svém účtu. E-maily až s produkčním SMTP.                                   |         |
| 8   | Přejmenovat na homepage „Vybrané výrobky“?                   | ne                                                                                                    |         |

## Kontext

- Funkce `review_seller` umí schválit i zamítnout a ověřuje, že ji volá admin. Admin už smí číst všechny žádosti a přes `get_seller_private_details` i soukromé údaje.
- Čekající žádost může žadatel kdykoli upravit. Admin by tak mohl schválit něco jiného, než si přečetl.
- Databáze neukládá, kdy byla žádost odeslána znovu, takže čekající žádosti nejde správně seřadit.
- Pro administraci neexistují náhledy.

## Část 1: databáze (`feat/db-admin-zadosti`)

- Nový sloupec `submitted_at`: čas posledního odeslání. Nastavuje ho jen databáze, u starších žádostí se doplní z `created_at`.
- Nová tabulka `seller_reviews` s historií rozhodnutí (rozhodnutí 2). Čte ji jen admin, zapisuje do ní jen `review_seller`.
- `review_seller` nově:
  - odmítne zamítnutí bez důvodu,
  - dostane čas poslední změny, který admin viděl, a skončí chybou, pokud se žádost mezitím změnila nebo ji vyřídil někdo jiný,
  - uloží rozhodnutí do historie.
- pgTAP testy: kdo smí číst a zapisovat historii, zamítnutí bez důvodu, změna žádosti během posuzování, pozastavení schváleného obchodu.

## Část 2: administrace na webu (`feat/admin-zadosti`)

| Stránka                | Obsah                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `/admin/prodejci`      | seznam podle stavu: čekající (výchozí, nejstarší první), schválení, zamítnutí; počet u každého stavu      |
| `/admin/prodejci/[id]` | všechny údaje včetně soukromých, historie rozhodnutí a tlačítka „Schválit“, „Zamítnout“ nebo „Pozastavit“ |

- Zamítnutí a pozastavení otevře pole pro důvod (nejvýš 1000 znaků) s upozorněním, že ho žadatel uvidí.
- Když se žádost mezitím změnila, stránka to oznámí, ukáže nové údaje a zachová rozepsaný důvod.
- Na `/ucet` má admin odkaz do administrace. Schválení, zamítnutí i pozastavení se tam prodejci ukáže srozumitelným textem.
- Roli ověřuje server na každé stránce a v každé akci, konečné slovo má databáze. Skrytý odkaz není ochrana.
- Stránky administrace se neindexují ve vyhledávačích.

## Společné požadavky

- Formuláře ověřuje Zod schéma z `packages/shared`, limity stejné jako v databázi. Ovládání klávesnicí funguje, chyba je textem u pole.
- Vzhled podle `docs/design/design-system.md`, použitelný i na mobilu. přestoze chybí náhledy, nepotrebujeme schvalovat nahledy, zpracuj rovnou i zbytek.
- Nové komponenty patří na `/styleguide`.

## Hotovo, když

1. Admin na webu schválí čekající žádost a obchod je hned veřejně viditelný.
2. Admin zamítne žádost s důvodem, žadatel ho uvidí, žádost opraví a odešle znovu. Admin u ní vidí předchozí důvod.
3. Admin pozastaví schválený obchod a jeho výrobky zmizí z katalogu.
4. Kdo není admin, se k administraci ani historii nedostane, ani přímým voláním API.
5. Admin nemůže omylem schválit žádost, která se od otevření stránky změnila.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. `docs/architecture.md`, `docs/local-setup.md` a `CLAUDE.md` odpovídají novému stavu.

## Mimo rozsah

Přidávání výrobků a fotek (návrh na úkol 005), e-maily o výsledku, správa uživatelů a rolí, schvalování jednotlivých výrobků, úprava cizích údajů adminem a statistiky.

## Produkce (dělá majitel)

- Spustit migraci.
- Zaregistrovat svůj účet a jednou mu SQL příkazem nastavit roli admina.

## Postup

Dva PR v uvedeném pořadí, druhý začíná až po sloučení prvního. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
