# ADR 0001: Technologický stack

- Stav: přijato
- Datum: 2026-12-06

## Kontext

Online tržiště s registrací a schvalováním prodejců, později s platbami a provizí. Web a aplikace
pro Android a iPhone. Vývoj vede převážně AI (Claude Code), ověřuje ho CI a majitel projektu
kontroluje pull requesty. Rozpočet na začátku minimální.

## Rozhodnutí

- Monorepo (pnpm + Turborepo), TypeScript strict ve všech částech.
- Web: Next.js (SEO je pro tržiště důležité). Mobil: React Native + Expo (sdílený jazyk a typy).
- Backend: Supabase (Postgres, Auth, Storage). Oprávnění vynucuje databáze přes RLS.
- Databáze je Postgres, ne MariaDB: RLS a hotový backend Supabase výrazně zrychlí prototyp.
- Testy: Vitest, pgTAP (pravidla přístupu), později Playwright a Maestro.
- CI: GitHub Actions. AI nástroj: Claude Code s pravidly v `CLAUDE.md` a `.claude/settings.json`.

## Důsledky

- Přechod ze Supabase pryč je možný (pod ním je standardní Postgres), ale znamená nahradit
  Auth a Storage.
- Pravidla přístupu musí mít databázové testy; jejich selhání blokuje merge.
- Platby (Stripe Connect) a právní požadavky (DSA, GDPR) se řeší v další fázi.
