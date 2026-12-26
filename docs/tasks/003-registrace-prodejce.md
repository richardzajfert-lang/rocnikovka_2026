# Úkol 003: Přihlášení a žádost prodejce

Stav: schváleno

## Cíl

Návštěvník si na webu vytvoří účet, přihlásí se a odešle žádost, aby se stal prodejcem. Na svém účtu vidí, jestli žádost čeká, je schválená, nebo zamítnutá a proč. Samotné schvalování v administraci je další úkol.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                                                | Doporučení                                                                                         | Odpověď |
| --- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------- |
| 1   | Jak se budou uživatelé přihlašovat?                   | E-mailem a heslem. Přihlášení přes Google nebo Apple jde přidat později.                           |         |
| 2   | Vyžadovat potvrzení e-mailu před přihlášením?         | Ano. Jinak si kdokoli založí účet na cizí adresu.                                                  |         |
| 3   | Jak dlouhé heslo?                                     | Nejméně 10 znaků, bez povinných číslic a symbolů. Dnes je lokálně nastaveno 6.                     |         |
| 4   | Přidat závislost `@supabase/ssr`?                     | Ano. Oficiální knihovna Supabase, která drží přihlášení v cookies, aby ho znal i server.           |         |
| 5   | Které údaje jsou v žádosti povinné?                   | Název obchodu, město, obor, popis a kontaktní e-mail. Citát nepovinný. Logo až s nahráváním fotek. |         |
| 6   | Chtít v žádosti i IČO a adresu?                       | Adresu ano, IČO jako nepovinné.                                                                    |         |
| 7   | Může zamítnutý prodejce žádost opravit a podat znovu? | Ano. Dnes to databáze neumožňuje, zamítnutí je konečné.                                            |         |
| 8   | Kdo určí adresu obchodu (např. `atelier-stribro`)?    | Navrhne se z názvu a žadatel ji může před odesláním upravit. Potom se nemění.                      |         |
| 9   | Souhlas s obchodními podmínkami při registraci?       | Souhlas s podmínkami hned jako povinný, nehledě na to, že text podmínek zatím neexistuje.          |         |

## Kontext

- Databáze už má `profiles` (vznikají samy při registraci), `seller_profiles` se stavem žádosti a funkci `review_seller`. Pravidla přístupu jsou otestovaná.
- Žádost nejde podat znovu: každý uživatel může mít jen jednu a její stav sám změnit nemůže.
- Web zatím čte databázi jen jako nepřihlášený návštěvník (`apps/web/src/lib/supabase/server.ts`). „Přihlásit se“ a „Stát se prodejcem“ vedou na „Připravujeme“.
- Základ validace žádosti je v `packages/shared/src/seller.ts`, chybí v něm město, obor a citát.
- Pro formuláře a účet neexistují náhledy. Komponenta `Input` včetně chybového stavu hotová je.
- Lokální e-maily se nikam neodesílají, zachytí je Mailpit na http://127.0.0.1:54324.

## Část 1: účet a přihlášení (`feat/prihlaseni`)

| Stránka             | Obsah                                                  |
| ------------------- | ------------------------------------------------------ |
| `/registrace`       | e-mail a heslo, potom výzva k potvrzení e-mailu        |
| `/prihlaseni`       | e-mail a heslo, odkaz na zapomenuté heslo a registraci |
| `/zapomenute-heslo` | odeslání odkazu na e-mail                              |
| `/nove-heslo`       | nastavení hesla po otevření odkazu                     |
| `/ucet`             | e-mail přihlášeného, změna hesla, odhlášení            |

- V hlavičce a mobilním menu je místo „Přihlásit se“ po přihlášení „Můj účet“.
- Stránky `/ucet` a níže přesměrují nepřihlášeného na přihlášení a po něm ho vrátí zpět. Návrat je možný jen na adresy v rámci webu.
- Registrace vyžaduje souhlas s obchodními podmínkami (rozhodnutí 9). Databáze k účtu uloží verzi podmínek a čas souhlasu. Než vznikne skutečný text, ukládá se verze `navrh` a po jeho doplnění bude nutné si souhlas vyžádat znovu.
- Přihlášeného vždy ověřuje server. Samotná přítomnost cookie nestačí.
- Hlášky neprozradí, jestli je e-mail už zaregistrovaný.
- E-maily k potvrzení účtu a obnově hesla jsou česky. Šablony jsou v repozitáři.
- Veřejný katalog dál čte databázi jako nepřihlášený návštěvník, aby prodejce v katalogu neviděl vlastní koncepty.

## Část 2: databáze pro žádost (`feat/db-zadost-prodejce`)

- Nová funkce `resubmit_seller_application`: majitel zamítnuté žádosti ji vrátí do stavu „čeká“ a důvod zamítnutí se smaže. V jiném stavu skončí chybou.
- Povinné údaje podle rozhodnutí 5 vynucuje databáze u nově odeslaných žádostí. Migrace nesmí selhat na už existujících prodejcích.
- pgTAP testy: cizí žádost nejde podat znovu, schválený prodejce se funkcí nevrátí mezi čekající, nikdo si nenastaví stav sám.
- Nové sloupce pro poštovní adresu (povinná) a IČO (nepovinné, rozhodnutí 6). Stejně jako kontaktní e-mail je čte jen majitel a admin.
- Rozšířit `sellerApplicationSchema` o město, obor, citát, adresu a IČO, limity stejné jako v databázi.

## Část 3: žádost na webu (`feat/zadost-prodejce`)

- `/stat-se-prodejcem`: krátké vysvětlení postupu a formulář. Nepřihlášený nejdřív projde registrací nebo přihlášením a vrátí se.
- `/ucet` ukáže stav žádosti:

| Stav        | Co uživatel vidí                                                          |
| ----------- | ------------------------------------------------------------------------- |
| bez žádosti | odkaz „Stát se prodejcem“                                                 |
| čeká        | odeslané údaje a možnost je upravit                                       |
| zamítnutá   | důvod, úprava údajů a tlačítko „Odeslat znovu“                            |
| schválená   | potvrzení a úprava veřejných údajů; výrobky zatím vedou na „Připravujeme“ |

- Obsazená adresa obchodu se ukáže jako chyba u pole, vyplněné údaje zůstanou.
- Odkazy „Stát se prodejcem“ v patičce vedou na novou stránku.
- Postup, jak lokálně vytvořit admina a schválit žádost bez administrace, popsat v `docs/local-setup.md`.

## Společné požadavky

- Formuláře ověřuje Zod schéma na serveru, konečné slovo má databáze.
- Chyba je textem u pole, při odeslání se fokus přesune na první chybné pole. Formuláře jdou ovládat klávesnicí a fungují se správci hesel.
- Hesla ani přihlašovací tokeny se nikde nevypisují do logů.
- Vzhled podle `docs/design/design-system.md`. Protože chybí náhledy, ukážu po první stránce snímky ke schválení, než udělám zbytek.
- Nové komponenty (například víceřádkové pole a hlášení) patří na `/styleguide`.

## Hotovo, když

1. Nový uživatel se lokálně zaregistruje, potvrdí e-mail, přihlásí se, odešle žádost a vidí, že čeká na schválení.
2. Po zamítnutí vidí důvod, údaje opraví a odešle znovu. Po schválení vidí, že je prodejcem.
3. Zapomenuté heslo jde obnovit přes e-mail.
4. Uživatel se nedostane k cizímu účtu ani žádosti, ani přímým voláním API.
5. Katalog funguje stejně pro přihlášené i nepřihlášené a neexistující stránky dál vracejí 404.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. Přihlášení je popsané v novém ADR a v `docs/architecture.md`.

## Mimo rozsah

Administrace a schvalování na webu, e-maily o výsledku žádosti, nahrávání loga a fotek, správa výrobků, veřejný profil prodejce, košík, oblíbené, přihlášení přes Google nebo Apple a smazání účtu. Smazání účtu bude nutné před spuštěním do provozu.

## Produkce (dělá majitel)

- V nastavení Supabase zapnout potvrzování e-mailů, délku hesla, adresu webu a povolené adresy pro návrat. Soubor `config.jsonc` platí jen lokálně.
- Nastavit vlastní SMTP server pro odesílání e-mailů a vložit české šablony.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR. Produkční migraci spouští majitel.
