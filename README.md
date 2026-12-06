# Marketplace

Online tržiště: prodejci se registrují, majitel je schvaluje a po schválení prodávají přes
platformu (provize z prodejů přijde později). Aktuální prototyp: registrace a schvalování
prodejců, profily, nahrávání fotek produktů a veřejné procházení.

## Struktura

| Složka            | Obsah                                                         |
| ----------------- | ------------------------------------------------------------- |
| `apps/web`        | Web (Next.js), vznikne podle `docs/local-setup.md`            |
| `apps/mobile`     | Aplikace pro Android a iPhone (Expo), další krok              |
| `packages/shared` | Sdílená schémata a konstanty (Zod, limity obrázků)            |
| `supabase/`       | Databázové migrace, pravidla přístupu (RLS), databázové testy |
| `docs/`           | Dokumentace a rozhodnutí o architektuře                       |
| `.github/`        | CI, Dependabot, šablona pull requestu, CODEOWNERS             |
| `.claude/`        | Nastavení Claude Code (oprávnění, hooky)                      |

## Začínáme

Postup je v [docs/local-setup.md](docs/local-setup.md). Pravidla pro práci s AI jsou v
[CLAUDE.md](CLAUDE.md).

Nejčastější příkazy: `pnpm check` (formát, lint, typy, testy), `pnpm db:start`, `pnpm db:test`.
