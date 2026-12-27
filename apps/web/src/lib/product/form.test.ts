import { productDetailsSchema } from "@marketplace/shared";
import { describe, expect, it } from "vitest";
import { getProductErrors, readProductForm, toProductArgs } from "./form";

function form(...entries: [string, string][]): FormData {
  const data = new FormData();
  for (const [name, value] of entries) data.append(name, value);
  return data;
}

describe("product form", () => {
  it("saves a product without an option as one variant without a value", () => {
    const input = readProductForm(form(["title", "Hrnek"], ["stock", "3"]));
    expect(toProductArgs(productDetailsSchema.parse(input))).toEqual({
      p_title: "Hrnek",
      p_materials: [],
      p_variants: [{ value: null, stock: 3 }],
    });
  });

  it("keeps the order of variants", () => {
    const input = readProductForm(
      form(
        ["title", "Prsten"],
        ["priceCzk", "1 490"],
        ["subcategory", "sperky/prsteny"],
        ["materials", "stribro"],
        ["materials", "drevo"],
        ["hasOption", "on"],
        ["optionName", "Velikost"],
        ["variantValue", "M"],
        ["variantStock", "1"],
        ["variantValue", "S"],
        ["variantStock", "0"],
      ),
    );
    expect(toProductArgs(productDetailsSchema.parse(input))).toMatchObject({
      p_price_czk: 1490,
      p_category_slug: "sperky",
      p_subcategory_slug: "prsteny",
      p_materials: ["stribro", "drevo"],
      p_option_name: "Velikost",
      p_variants: [
        { value: "M", stock: 1 },
        { value: "S", stock: 0 },
      ],
    });
  });

  it("names the wrong field of a variant", () => {
    const input = readProductForm(
      form(
        ["title", "Prsten"],
        ["hasOption", "on"],
        ["optionName", "Velikost"],
        ["variantValue", ""],
        ["variantStock", "1"],
      ),
    );
    const { error } = productDetailsSchema.safeParse(input);
    expect(error && getProductErrors(error)).toEqual({ "variants.0.value": "Vyplňte hodnotu" });
  });
});
