# Designový systém ByHand (varianta A1: výrazné zaoblení)

Zdroj pravdy pro vzhled. Náhledy stránek jsou v `docs/design/mockups/` (A1-*.png). Při rozporu mezi tímto souborem a náhledem rozhoduje tento soubor; rozpor nahlaste.

## Principy

- Černobílé, aby nerušilo fotky produktů. Žádné další barvy (kromě stavů chyb viz níže).
- Čisté, přehledné, jednoduché ovládání. Hodně bílého místa, tenké linky.
- Výrazné černé bloky pro zvýraznění (hero, prodejci, profil tvůrce, výzva, patička).
- Čeština, vykání, běžný tón. Ceny ve tvaru `1 490 Kč` (pevná mezera před číslem tisíců i před „Kč“).

## Písma (next/font/google, subset `latin` + `latin-ext`, kvůli češtině)

| Použití                 | Písmo                         | Poznámka                                                                                      |
| ----------------------- | ----------------------------- | --------------------------------------------------------------------------------------------- |
| Nadpisy                 | Playfair Display 500          | h1 hero 80/1.02 (mobil 40), h2 sekce 44 (mobil 30), název karty 19                            |
| Text, popisky, tlačítka | Source Sans 3 400/500/600/700 | základ 16/1.5, malý text 14, popisky 12–13                                                    |
| Logo                    | Playfair Display 600          | Psaní „ByHand“, letter-spacing -0.01em (náhledy ještě ukazují původní „BYHAND“ v Bodoni Moda) |

Popisek (label): 12 px, VELKÁ písmena, letter-spacing 0.12em, barva `#5c5c5c`.
Tlačítko: 14 px, VELKÁ písmena, letter-spacing 0.08em, váha 600.

## Barvy

| Token                                                                                                                                                                  | Hodnota   | Použití                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------ |
| `ink`                                                                                                                                                                  | `#111111` | text, černé bloky, primární tlačítko |
| `ink-2`                                                                                                                                                                | `#333333` | delší text                           |
| `muted`                                                                                                                                                                | `#5c5c5c` | popisky, pomocný text                |
| `line`                                                                                                                                                                 | `#d8d8d8` | linky, ohraničení                    |
| `surface`                                                                                                                                                              | `#f3f3f3` | světlé bloky (úvod kategorie)        |
| `paper`                                                                                                                                                                | `#ffffff` | pozadí                               |
| `on-dark-muted`                                                                                                                                                        | `#cfcfcf` | pomocný text na černém               |
| Placeholdery fotek: odstíny šedé `#dcdcdc`–`#ececec`. Chyba ve formuláři: bez červené, tučný text `ink` s „×“ a silné ohraničení 2 px (rozhodnutí lze později změnit). |

## Zaoblení a rozměry

- Karty produktů, fotky, světlé bloky: **24 px** (úvod kategorie 32 px).
- Černé bloky a patička: **40 px** (mobil 28 px).
- Tlačítka, chipy, vyhledávání, vstupy: **plně kulaté** (999 px). Textarea 16 px.
- Checkbox 6 px, tlačítko srdce kulaté, náhledy galerie 16 px.
- Web: šířka návrhu 1440, boční okraj 64 px, mřížka produktů 4 sloupce (kategorie 3 sloupce vedle filtrů 280 px, mezera 40 px), mezera 24 px. Mobil: 390, okraj 20 px, 2 sloupce, mezera 14 px.
- Stránka musí být plynulá (responsivní), 1440 a 390 jsou referenční šířky.

## Komponenty a stavy

- **Tlačítka:** primární (černé, bílý text), vedlejší (obrys 1,5 px), na černém (bílé / bílý obrys), neaktivní (`#d8d8d8`, text `#6b6b6b`). Hover primárního: bílé s černým obrysem. Přidat viditelný focus: 2 px obrys `ink`, odsazení 2 px (v návrhu není, doplnit).
- **Karta produktu:** fotka 4:5, srdce vpravo nahoře (bílé kolečko; v oblíbených černé s plným srdcem), prodejce (label), název (Playfair), cena tučně. Hover: tmavší rámeček a druhá fotka.
- **Filtry (web):** levý panel 280 px: Cena (od–do + posuvník), Materiál a Prodejce (zaškrtávací pole s počty), tlačítko Zrušit filtry. Nad mřížkou odznaky aktivních filtrů a řazení.
- **Filtry (mobil):** tlačítka Filtry (černé) a Řazení (obrys), chipy; filtry se otevírají jako spodní panel (bottom sheet, zaoblený 32 px) s chipy pro materiál a prodejce.
- **Chip:** kulatý, obrys; vybraný černý s „×“.
- **Formuláře:** popisek nad polem, vstup kulatý, aktivní 2 px černý obrys, chyba s textem pod polem.
- **Úvod kategorie:** světlý blok (název, popisek, podkategorie jako chipy, ilustrační fotka).
- **Profil tvůrce:** černý blok přes celou šířku (avatar, jméno, popis, počet výrobků, od kdy prodává, město, tlačítka Zobrazit profil / Napsat tvůrci).

## Stránky (A1)

1. **Homepage:** oznamovací lišta, hlavička (vyhledávání vlevo, logo uprostřed, oblíbené / přihlášení / košík vpravo), kategorie v navigaci, černý hero blok, kategorie (5 dlaždic 3:4), vybrané výrobky, černý blok prodejců, hodnoty značky (3 karty), patička (černý zaoblený blok).
2. **Kategorie:** úvod kategorie, vlevo filtry, vpravo řazení a mřížka 3 sloupce, uprostřed černá výzva „Hledáte něco na míru?“, stránkování.
3. **Detail:** hlavní fotka a pod ní náhledy (5), vpravo značka/prodejce, název, cena, délka řetízku, do košíku, srdce, harmonika (Popis, Materiály, Rozměry, Doprava a vrácení), pod tím profil tvůrce přes celou šířku, podobné výrobky.
4. **Mobil:** stejné stránky, hlavička s menu / logo / ikony + vyhledávání pod ní; detail má náhledy pod hlavní fotkou (žádné tečky) a lepkavou spodní lištu s cenou a „Do košíku“.

## Obsah

Kategorie: Šperky, Domácí dekorace, Oblečení, Doplňky, Umění. Texty a ceny v návrhu jsou ukázkové.
