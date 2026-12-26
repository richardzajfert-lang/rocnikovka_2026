import { describe, expect, it } from "vitest";
import { getFilterOptions } from "./filter-options";
import { SAMPLE_PRODUCTS } from "./samples";

describe("getFilterOptions", () => {
  it("offers named values from the products, the most frequent first", () => {
    const options = getFilterOptions(SAMPLE_PRODUCTS.toReversed(), []);
    expect(options.materials).toEqual([
      { value: "stribro", label: "Stříbro" },
      { value: "drevo", label: "Dřevo" },
    ]);
    expect(options.sellers).toEqual([
      { value: "atelier-stribro", label: "Atelier Stříbro" },
      { value: "drevo-marek", label: "Dřevo Marek" },
    ]);
  });
});
