# Nastavení GitHubu

Kontrolní seznam k ruční konfiguraci repozitáře. Co jde nastavit, závisí na plánu účtu:
u soukromých repozitářů na GitHub Free nejsou dostupná pravidla ochrany větví ani environments
(vyžadují placený plán). Bez nich platí pravidla v `CLAUDE.md` jen jako dohoda.

## Settings → General

- Sekce Pull Requests: povolit pouze **Allow squash merging**, zapnout
  **Automatically delete head branches**. Auto-merge je dostupný jen s ochranou větve.
- Výchozí větev `main` (Settings → Branches).

## Settings → Actions → General

- Actions permissions: povolit akce od GitHubu a ověřených autorů.
- Workflow permissions: **Read repository contents** (workflow si další práva řeší sám).

## Ochrana větve `main` (jen pokud plán dovolí)

- Require a pull request before merging
- Require status checks: `Format, lint, types, tests, build` a `Database tests (Supabase local stack)`
- Block force pushes a deletions
- Volitelně Require review from Code Owners

## Bez ochrany větve (GitHub Free, soukromé repo)

- Do `main` nepushovat přímo, vše přes pull request; merge až po zelené CI.
- Produkční klíče nedávat do GitHub secrets; produkční migrace spouštět ručně z počítače.

## Zabezpečení

- Settings → Code security: zapnout Dependabot alerts a security updates (dostupnost dalších
  funkcí u soukromých repozitářů ověřte přímo na stránce).
- Účet: zapnout dvoufázové ověření.
