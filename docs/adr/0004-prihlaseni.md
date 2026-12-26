# ADR 0004: Přihlášení přes Supabase Auth a cookies

- Stav: přijato
- Datum: 2026-12-26

## Kontext

Web potřebuje účty s e-mailem a heslem (zadání 003). Stránky se skládají na serveru, takže
přihlášeného musí poznat server.

## Rozhodnutí

- Přihlášení drží knihovna `@supabase/ssr` v cookies s příznakem `httpOnly`, skripty ve stránce je
  nepřečtou. S účty pracují jen Server Actions v `apps/web/src/lib/auth/actions.ts`.
- `src/proxy.ts` jen obnovuje končící přihlášení, protože stránky cookies zapisovat nemohou. O
  přístupu nerozhoduje: stránky volají `requireUser` a data chrání RLS.
- Databázi čtou dva klienti: `getPublicDb` (katalog, vždy jako nepřihlášený) a `getUserDb` (účet).
- Odkazy v e-mailech vedou na `/overeni` a platnost ztratí až po kliknutí na tlačítko. Poštovní
  filtry odkazy samy otevírají a jednorázový odkaz by tím spotřebovaly.
- Současné heslo při změně ověřuje web. Nastavení `require_current_password` v Supabase ho
  nevyžaduje u přihlášení, které začalo odkazem z e-mailu.
- Po změně hesla se ukončí přihlášení na ostatních zařízeních.
- Registrace a obnova hesla odpovídají stejně pro známé i neznámé adresy.
- Databáze k účtu ukládá verzi podmínek a čas souhlasu (`profiles.terms_version`,
  `terms_accepted_at`). Uživatel je změnit nemůže.

## Důsledky

- Hlavička ukazuje „Můj účet“ podle podpisu přihlášení, takže u smazaného účtu až hodinu po
  smazání. K datům se takový uživatel nedostane.
- Kdo přišel odkazem z e-mailu, může na `/nove-heslo` nastavit heslo bez znalosti současného.
- Verze podmínek je zatím `navrh`. Po napsání podmínek je nutné změnit `TERMS_VERSION`
  v `packages/shared/src/auth.ts` a vyžádat si souhlas znovu.
- Nastavení a šablony e-mailů v `supabase/` platí jen lokálně, v produkci je nastavuje majitel.
