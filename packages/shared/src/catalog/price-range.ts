import type { PriceRange } from "../price";
import type { Product } from "./schemas";

export const PRICE_STEP = 10;

export interface PriceBounds {
  min: number;
  max: number;
}

/** Lowest and highest price, rounded outwards to the slider step. */
export function getPriceBounds(products: readonly Product[]): PriceBounds {
  if (products.length === 0) return { min: 0, max: PRICE_STEP };
  const prices = products.map((product) => product.priceCzk);
  const min = Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP;
  const max = Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP;
  return { min, max: Math.max(max, min + PRICE_STEP) };
}

/** Reads a typed price such as `1 490 Kč`; `null` when it contains no digits. */
export function parsePriceInput(text: string): number | null {
  const digits = text.replace(/\D/g, "").slice(0, 7);
  return digits === "" ? null : Number(digits);
}

/** Orders and clamps the limits; a limit at the edge of the bounds means "no limit". */
export function normalizeRange({ min, max }: PriceRange, bounds: PriceBounds): PriceRange {
  const clamp = (value: number) => Math.min(Math.max(value, bounds.min), bounds.max);
  const low = clamp(min ?? bounds.min);
  const high = clamp(max ?? bounds.max);
  const from = Math.min(low, high);
  const to = Math.max(low, high);
  return { min: from === bounds.min ? null : from, max: to === bounds.max ? null : to };
}
