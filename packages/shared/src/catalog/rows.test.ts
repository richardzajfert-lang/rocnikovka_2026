import { describe, expect, it } from "vitest";
import { toProduct, toSeller, type ProductRow, type SellerRow } from "./rows";

const row: ProductRow = {
  slug: "nahrdelnik-kapka",
  title: "Náhrdelník Kapka",
  description: null,
  price_czk: 1490,
  category_slug: "sperky",
  subcategory_slug: "nahrdelniky",
  dimensions: "18 × 12 mm",
  option_name: "Délka řetízku",
  published_at: "2026-12-20T09:00:00.123456+00:00",
  seller: { slug: "atelier-stribro", name: "Atelier Stříbro" },
  materials: [
    { material: { slug: "drevo", name: "Dřevo", sort_order: 2 } },
    { material: { slug: "stribro", name: "Stříbro", sort_order: 1 } },
  ],
  variants: [
    { value: "45 cm", stock: 0, sort_order: 2 },
    { value: "40 cm", stock: 3, sort_order: 1 },
  ],
  images: [],
};

describe("toProduct", () => {
  it("orders materials and variants and leaves out database columns", () => {
    const product = toProduct(row);
    expect(product.materials).toEqual([
      { slug: "stribro", name: "Stříbro" },
      { slug: "drevo", name: "Dřevo" },
    ]);
    expect(product.variants).toEqual([
      { value: "40 cm", stock: 3 },
      { value: "45 cm", stock: 0 },
    ]);
  });

  it("uses one placeholder without photos and the title as a missing alt text", () => {
    expect(toProduct(row).images).toEqual([{ path: null, alt: row.title }]);
    const images = [{ storage_path: "a/b.jpg", alt_text: null, sort_order: 0 }];
    expect(toProduct({ ...row, images }).images).toEqual([{ path: "a/b.jpg", alt: row.title }]);
  });

  it("accepts a product without description, materials and variants", () => {
    const product = toProduct({ ...row, option_name: null, materials: [], variants: [] });
    expect(product).toMatchObject({ description: "", materials: [], variants: [] });
  });

  it("refuses a row without a price", () => {
    expect(() => toProduct({ ...row, price_czk: null })).toThrow();
  });
});

describe("toSeller", () => {
  it("accepts a seller with only the required details", () => {
    const seller: SellerRow = {
      slug: "atelier-stribro",
      name: "Atelier Stříbro",
      description: null,
      city: null,
      craft: null,
      quote: null,
      logo_path: null,
      workshop_path: null,
      approved_at: "2026-09-01T09:00:00+00:00",
      products: [{ count: 13 }],
    };
    expect(toSeller(seller)).toMatchObject({ sellingSince: 2026, productCount: 13, city: null });
  });
});
