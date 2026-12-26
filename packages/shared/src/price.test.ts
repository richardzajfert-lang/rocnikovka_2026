import { describe, expect, it } from "vitest";
import { formatPrice, formatPriceRange, formatProductCount } from "./price";

const NBSP = "\u00a0";

describe("formatPrice", () => {
  it.each([
    [0, `0${NBSP}Kč`],
    [690, `690${NBSP}Kč`],
    [1490, `1${NBSP}490${NBSP}Kč`],
    [1234567, `1${NBSP}234${NBSP}567${NBSP}Kč`],
  ])("formats %i", (price, expected) => {
    expect(formatPrice(price)).toBe(expected);
  });
});

describe("formatPriceRange", () => {
  it.each([
    [{ min: 300, max: 3000 }, `300–3${NBSP}000${NBSP}Kč`],
    [{ min: 300, max: null }, `od${NBSP}300${NBSP}Kč`],
    [{ min: null, max: 1500 }, `do${NBSP}1${NBSP}500${NBSP}Kč`],
    [{ min: 0, max: 500 }, `0–500${NBSP}Kč`],
    [{ min: null, max: null }, ""],
  ])("formats %o", (range, expected) => {
    expect(formatPriceRange(range)).toBe(expected);
  });
});

describe("formatProductCount", () => {
  it.each([
    [0, "výrobků"],
    [1, "výrobek"],
    [2, "výrobky"],
    [4, "výrobky"],
    [5, "výrobků"],
    [22, "výrobků"],
  ])("uses the right plural for %i", (count, noun) => {
    expect(formatProductCount(count)).toBe(`${count}${NBSP}${noun}`);
  });
});
