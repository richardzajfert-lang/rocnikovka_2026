# Mobilní aplikace na telefonu

Aplikace (`apps/mobile`) se při vývoji spouští v bezplatné aplikaci **Expo Go**. Mac, Android Studio
ani účet vývojáře nejsou potřeba. Telefon i počítač musí být ve stejné síti Wi-Fi.

## Jednou na začátku

1. Do iPhonu nainstalujte z App Store aplikaci **Expo Go** (na Androidu z Google Play). Musí
   podporovat Expo SDK 58, aktuální verze ho podporuje.
2. V kořenové složce repozitáře spusťte `pnpm install`.
3. Zkopírujte `apps/mobile/.env.example` do `apps/mobile/.env.local` a doplňte klíč `anon` /
   `publishable` z `pnpm db:status`. Je to stejný klíč jako v `apps/web/.env.local`. Adresu
   `127.0.0.1` nechte, aplikace si ji sama nahradí adresou počítače v síti.

## Spuštění

```powershell
pnpm db:start     # databáze, Docker Desktop musí běžet
pnpm mobile       # vypíše QR kód
```

1. Pokud se Windows zeptají na přístup k síti pro Node.js, povolte **soukromé sítě**.
2. Na iPhonu namiřte na QR kód aplikaci Fotoaparát a otevřete nabídnutý odkaz. Na Androidu kód
   naskenujte přímo v Expo Go.
3. Pokud iPhone požádá o přístup k zařízením v místní síti, povolte ho.

Změny kódu se v telefonu projeví samy. `Ctrl+C` v terminálu aplikaci ukončí.

## Když to nefunguje

- **Expo Go se k aplikaci nepřipojí:** telefon je v jiné síti, na mobilních datech nebo má zapnutou
  VPN, případně síť ve Windows není nastavená jako soukromá. Sítě pro hosty často spojení mezi
  zařízeními blokují. Na iPhonu zkontrolujte Nastavení → Soukromí a zabezpečení → Místní síť → Expo Go.
- **Aplikace se otevře, ale píše „Nabídku se nepodařilo načíst“:** neběží databáze, v `.env.local` je
  špatný klíč, nebo firewall blokuje port 54321. Ověříte to v Safari na telefonu: adresa
  `http://<adresa počítače>:54321` musí odpovědět, i kdyby chybou. Adresu počítače ukazuje Expo pod
  QR kódem. Pokud neodpoví, povolte ve firewallu Docker Desktop pro soukromé sítě.
- **Změna `.env.local` se neprojevila:** ukončete aplikaci a spusťte `pnpm mobile --clear`.
- **Expo Go hlásí jinou verzi SDK:** Expo Go podporuje vždy jen jednu verzi. Aplikaci v telefonu
  aktualizujte, nebo je čas povýšit projekt.

Režim `--tunnel` nepoužívejte: telefon by dostal aplikaci, ale ne místní databázi.

## Kontrola bez telefonu

`pnpm --filter @marketplace/mobile web` otevře aplikaci v prohlížeči. Slouží jen pro rychlou kontrolu
vzhledu, v telefonu se může chovat jinak.
