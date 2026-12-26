import type { Product } from "@marketplace/shared";
import { describe, expect, it } from "vitest";
import {
  EMPTY_FILTERS,
  countActiveFilters,
  countFacets,
  filterProducts,
  paginate,
  sortProducts,
  toggle,
  type CatalogFilters,
} from "./filters";

function product(slug: string, overrides: Partial<Product>): Product {
  return {
    slug,
    title: slug,
    description: "",
    priceCzk: 100,
    categorySlug: "sperky",
    subcategorySlug: "prsteny",
    sellerSlug: "atelier",
    materials: ["stribro"],
    dimensions: "-",
    option: null,
    stock: 1,
    images: [{ path: null, alt: slug }],
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const a = product("a", { title: "Čelenka", priceCzk: 300, createdAt: "2026-01-03T00:00:00Z" });
const b = product("b", {
  title: "Cop",
  priceCzk: 500,
  materials: ["drevo", "stribro"],
  sellerSlug: "marek",
  createdAt: "2026-01-02T00:00:00Z",
});
const c = product("c", {
  title: "Dřívko",
  priceCzk: 300,
  materials: ["drevo"],
  sellerSlug: "marek",
  subcategorySlug: "naramky",
  createdAt: "2026-01-04T00:00:00Z",
});
const all = [a, b, c];

const filters = (overrides: Partial<CatalogFilters>) => ({ ...EMPTY_FILTERS, ...overrides });
const slugs = (items: Product[]) => items.map((item) => item.slug);

describe("filterProducts", () => {
  it("returns everything without filters", () => {
    expect(filterProducts(all, EMPTY_FILTERS)).toEqual(all);
  });

  it("treats values in one group as alternatives", () => {
    expect(slugs(filterProducts(all, filters({ materials: ["stribro", "drevo"] })))).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("combines groups", () => {
    const result = filterProducts(all, filters({ materials: ["stribro"], sellers: ["marek"] }));
    expect(slugs(result)).toEqual(["b"]);
  });

  it("includes both price limits and supports open ranges", () => {
    expect(slugs(filterProducts(all, filters({ price: { min: 300, max: 300 } })))).toEqual([
      "a",
      "c",
    ]);
    expect(slugs(filterProducts(all, filters({ price: { min: 301, max: null } })))).toEqual(["b"]);
  });

  it("filters by subcategory", () => {
    expect(slugs(filterProducts(all, filters({ subcategory: "naramky" })))).toEqual(["c"]);
  });
});

describe("sortProducts", () => {
  it.each([
    ["nejnovejsi", ["c", "a", "b"]],
    ["cena-asc", ["c", "a", "b"]],
    ["cena-desc", ["b", "c", "a"]],
    // Czech alphabet: C before Č before D.
    ["nazev", ["b", "a", "c"]],
  ] as const)("sorts by %s", (sort, expected) => {
    expect(slugs(sortProducts(all, sort))).toEqual(expected);
  });

  it("does not change the input", () => {
    const input = [a, b, c];
    sortProducts(input, "cena-desc");
    expect(input).toEqual([a, b, c]);
  });
});

describe("countFacets", () => {
  it("ignores the selection in the same group but respects the others", () => {
    const counts = countFacets(all, filters({ materials: ["stribro"], sellers: ["marek"] }));
    expect(Object.fromEntries(counts.materials)).toEqual({ drevo: 2, stribro: 1 });
    expect(Object.fromEntries(counts.sellers)).toEqual({ atelier: 1, marek: 1 });
  });
});

describe("countActiveFilters", () => {
  it("counts the price range once", () => {
    const active = filters({ materials: ["stribro", "drevo"], price: { min: 1, max: 2 } });
    expect(countActiveFilters(active)).toBe(3);
    expect(countActiveFilters({ ...active, subcategory: "prsteny" })).toBe(4);
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
  });
});

describe("toggle", () => {
  it("adds and removes a value", () => {
    expect(toggle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("paginate", () => {
  it("returns the requested page", () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual({
      items: [3, 4],
      page: 2,
      pageCount: 3,
      total: 5,
    });
  });

  it("moves an out-of-range page to the last one and handles an empty list", () => {
    expect(paginate([1, 2, 3], 99, 2)).toMatchObject({ items: [3], page: 2 });
    expect(paginate([], 1)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
  });
});
