import { describe, expect, it } from "vitest";
import { getMissingNames } from "./missing";

const complete = {
  description: "Text",
  categorySlug: "sperky",
  subcategorySlug: "prsteny",
  priceCzk: 100,
  dimensions: "1 cm",
  materials: ["stribro"],
  variants: [{ value: null, stock: 0 }],
  photos: [{ id: "1", path: "a/b.jpg", description: null }],
};

describe("getMissingNames", () => {
  it("is empty for a complete product, even a sold out one", () => {
    expect(getMissingNames(complete)).toEqual([]);
  });

  it("names everything an empty draft needs", () => {
    expect(
      getMissingNames({
        description: null,
        categorySlug: null,
        subcategorySlug: null,
        priceCzk: null,
        dimensions: null,
        materials: [],
        variants: [],
        photos: [],
      }),
    ).toEqual(["fotka", "popis", "kategorie", "cena", "rozměry", "materiál", "počet kusů"]);
  });
});
