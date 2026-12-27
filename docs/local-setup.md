# Lokální nastavení (Windows 11)

Postup pro první zprovoznění po rozbalení kostry do naklonovaného repozitáře.
Příkazy spouštějte v PowerShellu v kořenové složce repozitáře. Před začátkem musí běžet
**Docker Desktop** a mít nainstalované Git, Node.js (LTS) a GitHub CLI.

## 1. Větev pro kostru

```powershell
git switch -c chore/project-scaffold
```

## 2. pnpm a závislosti

```powershell
corepack enable
corepack use pnpm@latest
```

`corepack use` zapíše do `package.json` pole `packageManager` (CI z něj čte verzi pnpm).
Pokud `corepack enable` skončí chybou oprávnění, spusťte PowerShell jednou jako správce, nebo
nainstalujte pnpm příkazem `npm install -g pnpm` a verzi zapište ručně:
`npm pkg set packageManager=pnpm@<verze z pnpm --version>`.

```powershell
pnpm add -D -w turbo typescript eslint @eslint/js typescript-eslint prettier husky lint-staged supabase
pnpm --filter @marketplace/shared add zod
pnpm --filter @marketplace/shared add -D vitest typescript eslint
pnpm install
```

Pokud pnpm hlásí "Ignored build scripts", spusťte `pnpm approve-builds` a povolte `supabase`
(stahuje svůj program při instalaci).

## 3. Lokální Supabase

```powershell
pnpm exec supabase init
```

Na otázku o nastavení pro VS Code / Deno odpovězte `N`. Příkaz vytvoří `supabase/config.jsonc`
(složky `migrations` a `tests` už existují).

```powershell
pnpm db:start     # poprvé stahuje obrazy, trvá několik minut
pnpm db:status    # vypíše adresy a lokální klíče
pnpm db:test      # databázové testy musí projít všechny
pnpm db:reset     # smaže lokální data a znovu vloží ukázková (supabase/seed.sql)
pnpm db:types     # po každé migraci vygeneruje typy pro TypeScript
```

Zkopírujte `.env.example` do `apps/web/.env.local` a doplňte klíč `anon` / `publishable`
z `pnpm db:status`.

## 4. Webová aplikace

```powershell
pnpm create next-app@latest apps/web
```

Doporučené odpovědi: TypeScript ano, ESLint ano, Tailwind ano, složka `src/` ano, App Router ano,
import alias ponechat výchozí. Pak:

1. Pokud generátor vytvořil `apps/web/.git` nebo `apps/web/pnpm-workspace.yaml`, smažte je.
2. V `apps/web/package.json` změňte `name` na `@marketplace/web` a přidejte skript
   `"typecheck": "next typegen && tsc --noEmit"`.
3. Do `apps/web/next.config.ts` přidejte `transpilePackages: ["@marketplace/shared"]`.
4. Závislosti:

```powershell
pnpm --filter @marketplace/web add @marketplace/shared@workspace:* @supabase/supabase-js @supabase/ssr
pnpm install
```

Web čte lokální databázi, takže před `pnpm dev` musí běžet `pnpm db:start`.

E-maily z registrace a obnovy hesla se lokálně nikam neodesílají, najdete je na
http://127.0.0.1:54324. Web otevírejte na http://localhost:3000, vedou tam i odkazy v e-mailech.
Po změně `supabase/config.jsonc` spusťte `pnpm db:stop` a `pnpm db:start`.

### Schválení prodejce bez administrace

Administrace zatím není. Lokálně žádost vyřídíte v Supabase Studiu (http://127.0.0.1:54323, SQL
Editor). Nejdřív si na webu zaregistrujte účet admina a jednou mu nastavte roli:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.test');
```

Potom schvalte obchod podle jeho adresy. Pro zamítnutí použijte `'rejected'` a jako čtvrtou hodnotu
důvod, například `'Doplňte prosím popis.'`. Třetí hodnota je čas poslední změny žádosti.

```sql
begin;
select set_config('request.jwt.claims', json_build_object('sub',
  (select id from auth.users where email = 'admin@example.test'))::text, true);
select public.review_seller(id, 'approved', updated_at, null)
from public.seller_profiles where slug = 'moje-dilna';
commit;
```

## 5. Formátování, kontrola a první commit

```powershell
pnpm format       # jednou naformátuje všechny soubory kostry
pnpm check        # formát + lint + typy + testy
git add -A
git commit -m "chore: add project scaffold"
git push -u origin chore/project-scaffold
```

Pak otevřete pull request (`gh pr create`) a ověřte, že CI prochází. Do `.github/CODEOWNERS`
nejdřív doplňte svoje GitHub uživatelské jméno místo `GITHUB_USERNAME`.

## 6. Claude Code

Spusťte `claude` v kořeni repozitáře. Přečte `CLAUDE.md` a `.claude/settings.json` (oprávnění a
hooky). Příkaz `/permissions` ukáže, co je povoleno, ptá se a zakázáno. Příkaz `/hooks` ukáže
aktivní hooky. Pro revize pull requestů v GitHubu pak spusťte `/install-github-app`.

## Časté problémy

- **`supabase start` selže:** Docker Desktop neběží nebo není zapnutá virtualizace.
- **Husky hook se nespustí:** po klonování spusťte `pnpm install` (skript `prepare` ho nastaví).
- **CI hlásí `format:check`:** spusťte lokálně `pnpm format` a commitněte změny.
