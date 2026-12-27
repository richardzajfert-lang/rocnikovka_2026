# ADR 0005: Fotky se upraví v prohlížeči a nahrají přímo do úložiště

- Stav: přijato
- Datum: 2026-12-27

## Kontext

Prodejci nahrávají fotky výrobků (zadání 005), často z telefonu. Takové fotky mívají přes 5 MiB
a obsahují polohu, u domácí dílny tedy adresu prodejce. Bucket `media` je veřejný. Přihlášení je
v cookies, které skripty nepřečtou (ADR 0004), a Server Action standardně přijme nejvýš 1 MB.

## Rozhodnutí

- Prohlížeč fotku překreslí jako JPEG s delší stranou nejvýš 2400 px. Přenese se jen obraz, takže
  poloha a další skryté údaje zařízení prodejce neopustí. Nová závislost není potřeba.
- Server ověří prodejce a vydá jednorázovou adresu pro jeden soubor (`createSignedUploadUrl`).
  Prohlížeč na ni fotku pošle přímo, bez přístupu k přihlášení.
- Teprve potom server ověří, že soubor existuje, a připojí ho k výrobku. Počet, pořadí a vlastnictví
  hlídá databáze.
- Fotky se nahrávají jedna po druhé, aby zůstaly v pořadí, v jakém je prodejce vybral.
- Smazání fotky nebo výrobku smaže nejdřív záznam a potom soubor. Opačné pořadí by mohlo na webu
  nechat rozbitou fotku.

- Stejnou cestou se nahrává logo a fotka dílny prodejce (zadání 006). Výměna platí jen proti
  obrázku, který akce přečetla, aby po dvou výměnách najednou nezůstal soubor navíc.

## Důsledky

- Kdo volá API přímo, může do své složky nahrát i fotku s polohou. Týká se to jen jeho vlastních fotek.
- Když prodejce zavře stránku uprostřed nahrávání nebo selže mazání souboru, zůstane v úložišti
  soubor, který nikdo nepoužívá. Pravidelný úklid zatím není.
- Jednorázová adresa platí dvě hodiny, i když je prodejce mezitím pozastaven. K výrobku už ale soubor
  nepřipojí.
- Formáty, které prohlížeč neumí otevřít (například HEIC mimo Safari), prodejce musí uložit jako JPEG.
- Mobilní aplikace bude muset fotky zmenšit a zbavit skrytých údajů sama.
