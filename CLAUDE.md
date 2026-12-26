# Marketplace project

Online marketplace where sellers register, are approved by the owner (admin), and later sell
through the platform for a commission. **Current scope (prototype):** seller registration and
approval, seller profiles, product photo upload, and a public frontend to browse sellers and
photos. No payments, cart or orders yet.

The owner is Czech. Talk to the owner in Czech; write code, comments, commit messages and this
file in English. User-facing UI text is Czech unless told otherwise.

## Stack

- Monorepo: pnpm workspaces + Turborepo, TypeScript (strict) everywhere
- `apps/web`: Next.js (App Router) + Tailwind
- `apps/mobile`: React Native + Expo (added after the web prototype)
- `packages/shared`: Zod schemas, constants and helpers used by web and mobile
- `supabase/`: Postgres schema (migrations), RLS policies, pgTAP tests. Backend = Supabase
  (Auth, Postgres, Storage)
- Tests: Vitest (unit), Playwright (web e2e, later), Maestro (mobile e2e, later), pgTAP (database)
- CI: GitHub Actions (`.github/workflows/ci.yml`)

## Commands (run from the repo root)

```
pnpm check          # format:check + lint + typecheck + test  (run before every commit)
pnpm format         # prettier --write .
pnpm lint | typecheck | test | build
pnpm db:start       # start local Supabase (Docker must be running)
pnpm db:test        # pgTAP tests in supabase/tests/database
pnpm db:reset       # recreate the local database from migrations
pnpm db:new <name>  # create a new migration file
```

## Rules (important)

1. **Never push to `main`, never merge PRs.** Work on a branch, open a PR, the owner merges
   after CI is green. Branch names: `feat/...`, `fix/...`, `chore/...`. Commit messages follow
   Conventional Commits (`feat: add seller registration form`).
2. **Small tasks, small PRs.** One task = one branch = one PR. Write or update tests together
   with the code. Plan first for anything larger than a few files.
3. **Database changes only via new migrations** (`pnpm db:new`). Never edit a migration that is
   already on `main`. Every new table needs RLS enabled, explicit grants, and a pgTAP test for
   who can read and write it.
4. **Authorization lives in the database (RLS), not only in the UI.** Never rely on hiding
   buttons. Sensitive columns (role, seller status) are changed only through
   `SECURITY DEFINER` functions that check `is_admin()`.
5. **Secrets:** never read, print or commit `.env*` files or keys. Use `.env.example` for
   documented variable names. Only local development keys are ever used in this repo.
6. **Never touch production.** No `supabase link`, no `supabase db push`, no production
   connection strings. Deployments are done by the owner.
7. Shared validation lives in `packages/shared` and must match the database CHECK
   constraints. Image limits: 5 MiB, JPEG/PNG/WebP only, path `<user id>/<uuid>.<ext>`.
8. Keep dependencies minimal. Ask before adding a new runtime dependency.
9. Update `docs/` (and this file) when structure, commands or decisions change. Record
   significant decisions as an ADR in `docs/adr/`.

## Domain model (prototype)

- `profiles` (role: buyer | seller | admin), created automatically per auth user
- `seller_profiles` (status: pending | approved | rejected), one per owner
- `products` belong to a seller; visible to the public only when `is_published` and the seller
  is approved
- `product_images` metadata; files in the public `media` bucket under `<user id>/...`
- Admin approves or rejects sellers via `public.review_seller(...)`

## Style

- TypeScript strict, no `any` without a comment explaining why
- Prefer small pure functions and Zod parsing at boundaries (forms, API input)
- Formatting is automatic (Prettier via hooks and pre-commit); do not hand-format

## Design

- The visual design is defined in `docs/design/design-system.md` and the mockups in `docs/design/mockups/` (direction "A1"). Read them before any UI work.
- All UI text is Czech, formal address (vykání). Prices are formatted like `1 490 Kč` with non-breaking spaces.
- Use design tokens only (defined in `apps/web/src/app/globals.css`, fonts in `fonts.ts`); never hardcode colors, radii or fonts in components.
- Fonts: Playfair Display (headings), Source Sans 3 (text), Bodoni Moda (logo, uppercase "BYHAND"); always load with the `latin-ext` subset.
- Palette is strictly black/white/grey so product photos stand out. Do not add accent colors without asking.
- Mockups are the target at 1440 px and 390 px; pages must be fluid in between. If a mockup and the design system disagree, ask.
- Every new UI component gets an entry on `/styleguide`.
