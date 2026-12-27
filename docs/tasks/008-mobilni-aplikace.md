# Úkol 008: Mobilní aplikace, první verze

Stav: schváleno

## Cíl

Vyzkoušet vývoj mobilní aplikace ve stejném repozitáři. Zákazník si v telefonu prohlédne nabídku ze stejné databáze jako na webu: výrobky, kategorie, prodejce a hledání.

## K rozhodnutí

Upravte odpověď, pokud s doporučením nesouhlasíte.

| #   | Otázka                            | Doporučení                                                                                                                                                  | Odpověď |
| --- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | Pro koho je první verze?          | Pro zákazníka, jen prohlížení bez přihlášení. Přihlášení a focení výrobků prodejcem by byl další úkol.                                                      |         |
| 2   | Na jakém telefonu budete zkoušet? | Na vlastním, přes bezplatnou aplikaci Expo Go. Funguje na Androidu i iPhonu a nepotřebuje Mac ani placený účet vývojáře. Napište prosím, jaký telefon máte. |         |
| 3   | Jaká bude navigace?               | Dole lišta: Domů, Kategorie, Hledat, Prodejci. Návrhy ukazují mobilní web s menu a patičkou, v aplikaci je lišta obvyklejší.                                |         |
| 4   | Co se srdíčky a košíkem?          | ponechat i kdyz jsou nefunkcni                                                                                                                              |         |
| 5   | Jaké filtry bude mít kategorie?   | rozsah filtru nechat stejny jako na webu                                                                                                                    |         |
| 6   | Souhlasíte s novými knihovnami?   | Ano, seznam je níže. Týkají se jen mobilní aplikace, web zůstane beze změny.                                                                                |         |

## Kontext

- Expo s React Native je rozhodnuté v [ADR 0001](../adr/0001-tech-stack.md). Aktuální je Expo SDK 58. Podporuje pnpm workspaces a Expo Go této verze je v App Store.
- Schémata, typy a formát cen už sdílí `packages/shared`. Převod řádků databáze na typy, řazení a stav výpisu jsou zatím jen ve webu.
- Hledání dělá databáze a [ADR 0006](../adr/0006-hledani-v-databazi.md) počítá s tím, že ho použije i aplikace. Databázi není potřeba měnit.
- Databáze běží na vašem počítači. Telefon se k ní dostane jen ve stejné síti a přes adresu počítače v ní, ne přes `127.0.0.1`. Brána firewall ve Windows si může vyžádat povolení.
- Na počítači není Android Studio. Aplikaci proto na telefonu nespustím, to zůstane na vás. Sám ověřím typy, testy, sestavení a vzhled v prohlížeči přes React Native for Web, který se od telefonu může lišit.

## Nové knihovny (jen `apps/mobile`)

| Knihovna                                                                                                                  | K čemu                                 |
| ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `expo`, `react-native`, `react`                                                                                           | základ aplikace                        |
| `expo-router` a jím vyžadované `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants` | obrazovky a navigace                   |
| `expo-image`                                                                                                              | fotky                                  |
| `expo-font`, `expo-splash-screen`, `expo-status-bar`                                                                      | písma, úvodní obrazovka, stavový řádek |
| `@expo-google-fonts/playfair-display`, `@expo-google-fonts/source-sans-3`                                                 | písma podle návrhu, i s českými znaky  |
| `react-native-svg`                                                                                                        | ikony                                  |
| `@supabase/supabase-js`                                                                                                   | čtení databáze, používá ho i web       |
| `react-dom`, `react-native-web`                                                                                           | jen kontrola vzhledu v prohlížeči      |

Přesné verze určí Expo SDK 58. Pokud si Expo vyžádá ještě jinou knihovnu, napíšu ji do popisu PR.

## Část 1: základ (`feat/mobil-zaklad`)

- `apps/mobile` v monorepu, TypeScript strict, zapojená do `pnpm check`, `pnpm build` a CI.
- Společný kód katalogu (převod řádků, české řazení, řazení výpisu) se přesune z webu do `packages/shared` i s testy. Web se chová stejně jako dosud.
- Barvy, zaoblení a písma podle designového systému. Test hlídá, že se hodnoty neliší od webu.
- Spodní lišta a domovská obrazovka s nejnovějšími výrobky z databáze. Tím se ověří celá cesta od databáze po telefon.
- Návod v `docs/`, jak aplikaci spustit na telefonu, včetně nastavení adresy databáze a firewallu.
- ADR 0007 o mobilní aplikaci.

## Část 2: nabídka (`feat/mobil-katalog`)

| Obrazovka | Obsah                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| Domů      | kategorie, nejnovější výrobky, tvůrci                                                                       |
| Kategorie | seznam kategorií; v kategorii stejné filtry a řazení jako na webu a výrobky                                 |
| Výrobek   | fotky s posouváním prstem, cena, volba varianty a sklad, popis, materiály, rozměry, tvůrce, podobné výrobky |

- Výpisy načítají další výrobky při posouvání.

## Část 3: prodejci a hledání (`feat/mobil-hledani`)

| Obrazovka       | Obsah                                              |
| --------------- | -------------------------------------------------- |
| Prodejci        | seznam podle české abecedy                         |
| Profil prodejce | logo, popis, fotka dílny, motto a výrobky          |
| Hledat          | pole, nalezení prodejci a výrobky, výběr kategorie |

## Společné požadavky

- Aplikace čte databázi jako nepřihlášený návštěvník, bez mezipaměti. Obrazovka se obnoví při otevření a potažením dolů.
- Každá obrazovka má stav načítání, prázdný stav a chybu s tlačítkem „Zkusit znovu“, třeba při výpadku sítě.
- V aplikaci je jen veřejný klíč databáze. Soubor `.env` vyplníte vy, já do něj nenahlížím.
- Vzhled vychází z mobilních návrhů a `docs/design/design-system.md`. Ovládací prvky mají popisky pro čtečky obrazovky a aplikace respektuje větší písmo v telefonu.
- Texty česky, vykání. Aplikace je jen na výšku a jen ve světlém vzhledu.
- Snímky před dokončením neukazuji. Po každé části aplikaci sami vyzkoušíte na telefonu a připomínky zapracuji.

## Hotovo, když

1. Podle návodu aplikaci spustíte na svém telefonu a uvidíte výrobky z místní databáze.
2. Výrobek zveřejněný na webu se v aplikaci objeví po obnovení obrazovky, skrytý zmizí.
3. Od kategorie, prodejce i hledání se dostanete k výrobku a zpět na stejné místo.
4. Bez připojení aplikace nespadne a nabídne opakování.
5. Web funguje stejně jako před přesunem společného kódu.
6. `pnpm check`, `pnpm build` a `pnpm db:test` projdou a CI je zelené u každého PR.
7. `docs/architecture.md` a `CLAUDE.md` odpovídají novému stavu.

## Mimo rozsah

Přihlášení, správa výrobků a focení v aplikaci, oblíbené, košík, zprávy, oznámení, otevírání odkazů z webu v aplikaci, tablety, tmavý vzhled, vydání v Google Play a App Store, automatické testy na telefonu (Maestro).

## Produkce

Nic se nenasazuje a databáze se nemění. Vydání v obchodech by byl samostatný úkol a vyžadoval by účty vývojáře u Googlu a Applu.

## Postup

Tři PR v uvedeném pořadí, každý začíná až po sloučení předchozího. Před každým PR `pnpm check` a `pnpm db:test`. Nepushovat do `main`, nemergovat PR.
