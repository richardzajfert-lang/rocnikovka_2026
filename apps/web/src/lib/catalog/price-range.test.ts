import { describe, expect, it } from "vitest";
import { products } from "@/mock/products";
import { getPriceBounds, normalizeRange, parsePriceInput } from "./price-range";

const bounds = { min: 200, max: 3400 };

describe("getPriceBounds", () => {
  it("covers all prices with whole steps", () => {
    const { min, max } = getPriceBounds(products);
    expect(products.every((p) => p.priceCzk >= min && p.priceCzk <= max)).toBe(true);
    expect([min % 10, max % 10]).toEqual([0, 0]);
  });

  it("returns a usable range for no products", () => {
    expect(getPriceBounds([])).toEqual({ min: 0, max: 10 });
  });
});

describe("parsePriceInput", () => {
  it.each([
    ["1\u00a0490\u00a0Kč", 1490],
    ["300", 300],
    ["", null],
    ["Kč", null],
  ])("reads %j", (text, expected) => {
    expect(parsePriceInput(text)).toBe(expected);
  });
});

describe("normalizeRange", () => {
  it.each([
    [
      { min: 300, max: 3000 },
      { min: 300, max: 3000 },
    ],
    [
      { min: 3000, max: 300 },
      { min: 300, max: 3000 },
    ],
    [
      { min: 200, max: 9999 },
      { min: null, max: null },
    ],
    [
      { min: null, max: 500 },
      { min: null, max: 500 },
    ],
  ])("turns %o into %o", (range, expected) => {
    expect(normalizeRange(range, bounds)).toEqual(expected);
  });
});
