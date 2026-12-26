# ADR 0003: Web čte katalog přímo z databáze

- Stav: přijato
- Datum: 2026-12-26

## Kontext

Majitel chce, aby web vždy ukazoval aktuální stav databáze, bez zpoždění daného mezipamětí.
Neexistující kategorie a výrobek musí vracet stav 404 (zadání 002).

## Rozhodnutí

- Každé načtení stránky čte databázi. Nic se neukládá mezi požadavky, sdílí se jen stejný dotaz
  v rámci jednoho požadavku (hlavička, patička, metadata a stránka).
- `cacheComponents` a `partialPrefetching` jsou v Next.js vypnuté. S nimi se odpověď začne odesílat
  dřív, než je znám výsledek dotazu, a neexistující výrobek by vracel 200.
- Web čte databázi jako nepřihlášený návštěvník, viditelnost určuje RLS.
- Dotaz má limit 5 sekund a neopakuje se. Při výpadku se ukáže chybová stránka.

## Důsledky

- Změna ceny, skladu nebo zveřejnění je vidět při dalším načtení stránky. Už otevřená stránka se
  sama neaktualizuje.
- Bez databáze web nefunguje a její zátěž roste s návštěvností. Kdyby to vadilo, jde mezipaměť
  přidat v `apps/web/src/lib/catalog/data.ts`.
- Build databázi nepotřebuje.
- Next.js plánuje `cacheComponents` v příští hlavní verzi zapnout všem. Před přechodem na ni je
  potřeba vyřešit stav 404, například v souboru `proxy.ts`.
- Zmenšené fotky si Next.js ukládá. Nevadí to, protože nová fotka má vždy novou adresu.
