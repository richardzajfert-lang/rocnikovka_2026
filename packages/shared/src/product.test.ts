import { describe, expect, it } from "vitest";
import { getMissingDetails, productDetailsSchema } from "./product";

const draft = {
  title: "Hrnek",
  description: "",
  priceCzk: "",
  subcategory: "",
  dimensions: "",
  materials: [],
  hasOption: false,
  stock: "1",
};
const withOption = {
  ...draft,
  hasOption: true,
  optionName: "Velikost",
  variants: [
    { value: "S", stock: "2" },
    { value: " M ", stock: "0" },
  ],
};

const issue = (input: unknown) => {
  const first = productDetailsSchema.safeParse(input).error?.issues[0];
  return first && [first.path.join("."), first.message];
};

describe("productDetailsSchema", () => {
  it("accepts a draft with only a title and stores empty fields as null", () => {
    expect(productDetailsSchema.parse(draft)).toEqual({
      ...draft,
      description: null,
      priceCzk: null,
      subcategory: null,
      dimensions: null,
      stock: 1,
    });
  });

  it("accepts variants and trims their values", () => {
    expect(productDetailsSchema.parse(withOption)).toMatchObject({
      optionName: "Velikost",
      variants: [
        { value: "S", stock: 2 },
        { value: "M", stock: 0 },
      ],
    });
  });

  it.each([
    ["1490", 1490],
    ["1 490 Kč", 1490],
    ["1\u00a0490,-", 1490],
    ["1000000", 1_000_000],
  ])("reads the price %j", (priceCzk, expected) => {
    expect(productDetailsSchema.parse({ ...draft, priceCzk }).priceCzk).toBe(expected);
  });

  it.each(["0", "1000001", "12,50", "12.50", "-5", "abc"])("refuses the price %j", (priceCzk) => {
    expect(issue({ ...draft, priceCzk })?.[0]).toBe("priceCzk");
  });

  it.each(["", "1,5", "-1", "10000"])("refuses the stock %j", (stock) => {
    expect(issue({ ...draft, stock })?.[0]).toBe("stock");
  });

  it("reads the category with the subcategory", () => {
    const { subcategory } = productDetailsSchema.parse({ ...draft, subcategory: "sperky/prsteny" });
    expect(subcategory).toEqual({ categorySlug: "sperky", subcategorySlug: "prsteny" });
    expect(issue({ ...draft, subcategory: "sperky" })?.[0]).toBe("subcategory");
  });

  it("counts a line break of the description as one character", () => {
    const description = `${"a".repeat(4998)}\r\nb`;
    expect(productDetailsSchema.parse({ ...draft, description }).description).toHaveLength(5000);
    expect(issue({ ...draft, description: `${description}c` })?.[0]).toBe("description");
  });

  it("points at the wrong variant", () => {
    const variants = [
      { value: "S", stock: "1" },
      { value: "s", stock: "1" },
    ];
    expect(issue({ ...withOption, variants })).toEqual([
      "variants.1.value",
      "Tuto hodnotu už máte",
    ]);
    expect(issue({ ...withOption, variants: [{ value: "S", stock: "x" }] })?.[0]).toBe(
      "variants.0.stock",
    );
    expect(issue({ ...withOption, variants: [] })?.[0]).toBe("variants");
    expect(issue({ ...withOption, optionName: " " })?.[0]).toBe("optionName");
  });
});

describe("getMissingDetails", () => {
  it("lists what publishing needs", () => {
    expect(getMissingDetails(productDetailsSchema.parse(draft))).toEqual([
      "description",
      "subcategory",
      "priceCzk",
      "dimensions",
      "materials",
    ]);
  });

  it("is empty for a complete product", () => {
    const complete = {
      ...draft,
      description: "Text",
      priceCzk: "100",
      subcategory: "sperky/prsteny",
      dimensions: "1 cm",
      materials: ["stribro"],
    };
    expect(getMissingDetails(productDetailsSchema.parse(complete))).toEqual([]);
  });
});
