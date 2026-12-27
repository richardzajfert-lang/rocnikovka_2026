import type { CatalogSeller, Product } from "@marketplace/shared";

/** Made-up data for the style guide and unit tests. The pages read the database instead. */

export function sampleProduct(slug: string, overrides: Partial<Product> = {}): Product {
  return {
    slug,
    title: slug,
    description: "",
    priceCzk: 100,
    categorySlug: "sperky",
    subcategorySlug: "prsteny",
    seller: { slug: "atelier-stribro", name: "Atelier Stříbro" },
    materials: [{ slug: "stribro", name: "Stříbro" }],
    dimensions: "Šířka 3 mm",
    optionName: null,
    variants: [{ value: null, stock: 1 }],
    images: [{ path: null, alt: slug }],
    publishedAt: "2026-01-01T00:00:00+00:00",
    ...overrides,
  };
}

export const SAMPLE_PRODUCTS: Product[] = [
  sampleProduct("nahrdelnik-kapka", {
    title: "Náhrdelník Kapka",
    priceCzk: 1490,
    subcategorySlug: "nahrdelniky",
    images: ["", ", detail 1", ", detail 2", ", detail 3", ", detail 4"].map((suffix) => ({
      path: null,
      alt: `Náhrdelník Kapka${suffix}`,
    })),
  }),
  sampleProduct("prsten-vetvicka", { title: "Prsten Větvička", priceCzk: 1290 }),
  sampleProduct("prsten-z-orechu", {
    title: "Prsten z ořechu",
    priceCzk: 595,
    seller: { slug: "drevo-marek", name: "Dřevo Marek" },
    materials: [{ slug: "drevo", name: "Dřevo" }],
  }),
];

export const SAMPLE_SELLER: CatalogSeller = {
  slug: "atelier-stribro",
  name: "Atelier Stříbro",
  description: "Ručně kované šperky ze stříbra a přírodních kamenů z malé pražské dílny.",
  city: "Praha",
  craft: "šperky ze stříbra",
  quote: "Šperky, které s vámi budou stárnout a zkrásní.",
  logoPath: null,
  workshopPath: null,
  sellingSince: 2026,
  productCount: 13,
};
