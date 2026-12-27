# ADR 0007: Mobilní aplikace v Expo Go se společným katalogem

- Stav: přijato
- Datum: 2026-12-27

## Kontext

Zadání 008 zkouší mobilní aplikaci pro zákazníka: prohlížení nabídky bez přihlášení. Vyvíjí se na
Windows a zkouší na iPhonu, bez Macu a bez účtu vývojáře.

## Rozhodnutí

- `apps/mobile` používá Expo SDK 58 a při vývoji běží v Expo Go. Smí proto používat jen nativní
  knihovny, které Expo Go obsahuje. Verze určuje Expo, kontroluje je `pnpm exec expo install --check`.
- Dotazy na katalog, převod řádků, filtry a řazení jsou v `packages/shared/src/catalog` a používá je
  web i aplikace. Klienta databáze dostanou jako parametr. Adresy stránek a jejich parametry zůstaly
  ve webu.
- Aplikace čte databázi přímo jako nepřihlášený návštěvník, o přístupu rozhoduje RLS. Stejně jako web
  nemá mezipaměť ([ADR 0003](0003-cteni-bez-mezipameti.md)): obrazovka se načte při každém otevření.
  Když načtení selže, zůstanou na ní poslední data a upozornění.
- Tokeny vzhledu jsou v `apps/mobile/src/theme/tokens.ts` ve velikostech pro telefon. Test hlídá shodu
  s `globals.css`. Knihovna pro styly není potřeba, stačí `StyleSheet`.
- Hlavní navigace je spodní lišta místo menu a patičky z mobilních návrhů webu.
- Při vývoji se adresa `127.0.0.1` nahradí adresou počítače, ze které telefon aplikaci načetl.

## Důsledky

- V aplikaci je jen veřejný klíč. Hodnoty `EXPO_PUBLIC_*` si z ní může přečíst kdokoli.
- Expo Go podporuje jednu verzi SDK. Po vydání nové je nutné projekt povýšit, nebo přejít na vlastní
  vývojové sestavení. To bude potřeba i pro vydání v obchodech, oznámení a otevírání odkazů z webu.
- Balíčky Expa a React Native se povyšují společně, ne jednotlivě podle návrhů Dependabotu.
- CI ověří, že se aplikace sestaví pro iOS i Android. Chování na telefonu zkouší majitel.
- Komponenty aplikace nejsou na `/styleguide`, ten je součástí webu.
