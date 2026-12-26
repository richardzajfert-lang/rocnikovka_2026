import { catalogSellerSchema, categorySchema, productSchema } from "@marketplace/shared";
import { describe, expect, it } from "vitest";
import { categories } from "./categories";
import { favoriteProductSlugs, featuredProductSlugs, products } from "./products";
import { sellers } from "./sellers";

const slugs = (items: { slug: string }[]) => items.map((item) => item.slug);

describe("sample data", () => {
  it("matches the shared schemas", () => {
    expect(() => categorySchema.array().parse(categories)).not.toThrow();
    expect(() => catalogSellerSchema.array().parse(sellers)).not.toThrow();
    expect(() => productSchema.array().parse(products)).not.toThrow();
  });

  it.each([
    ["categories", slugs(categories)],
    ["sellers", slugs(sellers)],
    ["products", slugs(products)],
  ])("has unique slugs in %s", (_name, values) => {
    expect(new Set(values).size).toBe(values.length);
  });

  it("links every product to an existing seller, category and subcategory", () => {
    const broken = products.filter((product) => {
      const category = categories.find(({ slug }) => slug === product.categorySlug);
      const hasSubcategory = category?.subcategories.some(
        ({ slug }) => slug === product.subcategorySlug,
      );
      return !hasSubcategory || !slugs(sellers).includes(product.sellerSlug);
    });
    expect(slugs(broken)).toEqual([]);
  });

  it("features and favorites only existing products", () => {
    expect(slugs(products)).toEqual(
      expect.arrayContaining([...featuredProductSlugs, ...favoriteProductSlugs]),
    );
  });
});
