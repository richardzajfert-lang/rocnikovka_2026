# Architektura (prototyp)

```
apps/web (Next.js)  ──┐
                      ├──►  Supabase  ──►  Postgres (RLS)  +  Storage bucket "media"
apps/mobile (Expo)  ──┘        │
        ▲                      └─ Auth (registrace a přihlášení)
        │
packages/shared (Zod schémata, limity obrázků)
```

## Tok registrace prodejce

1. Uživatel se zaregistruje (Supabase Auth). Trigger vytvoří řádek v `profiles` s rolí `buyer`.
2. Přihlášený uživatel odešle žádost: vznikne `seller_profiles` se stavem `pending`.
3. Admin žádost schválí nebo zamítne funkcí `public.review_seller(...)`. Při schválení se
   uživateli nastaví role `seller`.
4. Schválený prodejce vytváří produkty a nahrává fotky do bucketu `media` do složky
   `<id uživatele>/`.
5. Veřejnost vidí jen schválené prodejce a zveřejněné produkty (to vynucuje RLS v databázi).

## Kdo co smí

| Role                | Čtení                                                  | Zápis                                       |
| ------------------- | ------------------------------------------------------ | ------------------------------------------- |
| Nepřihlášený        | schválení prodejci, zveřejněné produkty a jejich fotky | nic                                         |
| Přihlášený uživatel | vlastní profil a vlastní žádost prodejce               | vlastní jméno, jednu žádost prodejce        |
| Prodejce (pending)  | vlastní profil prodejce                                | úprava vlastního profilu, nahrání loga      |
| Prodejce (approved) | totéž + vlastní nezveřejněné produkty                  | produkty a fotky ve vlastním obchodě        |
| Admin               | všichni prodejci                                       | schvalování a zamítání přes `review_seller` |

Pravidla jsou v `supabase/migrations/` a testovaná v `supabase/tests/database/`.

## Dále (mimo prototyp)

Platby a provize (Stripe Connect), košík a objednávky, moderace obsahu (nahlášení, blokace),
mobilní aplikace, e-mailová oznámení o schválení.
