import type { ProductVariant } from "@marketplace/shared";

/** Preselects the middle variant as in the design, or the first one in stock if it is sold out. */
export function getInitialVariant(variants: readonly ProductVariant[]): ProductVariant | undefined {
  const middle = variants[Math.floor(variants.length / 2)];
  if (middle && middle.stock > 0) return middle;
  return variants.find(({ stock }) => stock > 0) ?? middle;
}
