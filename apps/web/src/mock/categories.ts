import type { Category } from "@marketplace/shared";

export const categories: Category[] = [
  {
    slug: "sperky",
    name: "Šperky",
    description:
      "Šperky ze stříbra, kamenů a dřeva od českých zlatníků a návrhářů. Každý kus je originál, který vznikl v malé dílně.",
    subcategories: [
      { slug: "nahrdelniky", name: "Náhrdelníky" },
      { slug: "nausnice", name: "Náušnice" },
      { slug: "prsteny", name: "Prsteny" },
      { slug: "naramky", name: "Náramky" },
    ],
  },
  {
    slug: "domaci-dekorace",
    name: "Domácí dekorace",
    description:
      "Keramika, dřevo a textil, které zútulní váš domov. Vyrobeno ručně v malých sériích.",
    subcategories: [
      { slug: "keramika", name: "Keramika" },
      { slug: "drevene-nadobi", name: "Dřevěné nádobí" },
      { slug: "bytovy-textil", name: "Bytový textil" },
    ],
  },
  {
    slug: "obleceni",
    name: "Oblečení",
    description: "Oblečení ze lnu a vlny, ušité a utkané v českých dílnách.",
    subcategories: [
      { slug: "haleny-a-kosile", name: "Haleny a košile" },
      { slug: "svetry", name: "Svetry" },
      { slug: "sukne", name: "Sukně" },
    ],
  },
  {
    slug: "doplnky",
    name: "Doplňky",
    description: "Peněženky, šátky a drobnosti z kůže, lnu a dřeva pro každý den.",
    subcategories: [
      { slug: "kozene-zbozi", name: "Kožené zboží" },
      { slug: "satky-a-saly", name: "Šátky a šály" },
      { slug: "drobnosti", name: "Drobnosti" },
    ],
  },
  {
    slug: "umeni",
    name: "Umění",
    description: "Akvarely, tisky a kresby přímo od autorů.",
    subcategories: [
      { slug: "akvarely", name: "Akvarely" },
      { slug: "tisky", name: "Tisky" },
    ],
  },
];
