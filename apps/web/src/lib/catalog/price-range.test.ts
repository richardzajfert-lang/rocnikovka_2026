import { describe, expect, it } from "vitest";
import { getPriceBounds, normalizeRange, parsePriceInput } from "./price-range";
import { SAMPLE_PRODUCTS } from "./samples";

const bounds = { min: 200, max: 3400 };

describe("getPriceBounds", () => {
  it("covers all prices with whole steps", () => {
    // The cheapest sample costs 595 Kč.
    expect(getPriceBounds(SAMPLE_PRODUCTS)).toEqual({ min: 590, max: 1490 });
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
