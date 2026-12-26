import { describe, expect, it } from "vitest";
import { products } from "@/mock/products";
import { getFilterOptions } from "./filter-options";

describe("getFilterOptions", () => {
  const jewelry = products.filter((product) => product.categorySlug === "sperky");
  const options = getFilterOptions(jewelry, [], { "atelier-stribro": "Atelier Stříbro" });

  it("offers only values from the category, the most frequent first", () => {
    expect(options.materials[0]).toEqual({ value: "stribro", label: "Stříbro" });
    expect(options.materials.map(({ value }) => value)).not.toContain("papir");
    expect(options.sellers[0]).toEqual({ value: "atelier-stribro", label: "Atelier Stříbro" });
  });
});
