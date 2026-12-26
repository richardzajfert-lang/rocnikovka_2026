const NBSP = "\u00a0";

function groupThousands(amount: number): string {
  return String(Math.round(amount)).replace(/\B(?=(\d{3})+$)/g, NBSP);
}

/** Formats whole Czech crowns with non-breaking spaces, e.g. `1 490 Kč`. */
export function formatPrice(priceCzk: number): string {
  return `${groupThousands(priceCzk)}${NBSP}Kč`;
}

/** Price range where either end may be open. `null` means "no limit". */
export interface PriceRange {
  min: number | null;
  max: number | null;
}

/** Formats a range, e.g. `300–3 000 Kč`, `od 300 Kč`, `do 3 000 Kč`; empty when fully open. */
export function formatPriceRange({ min, max }: PriceRange): string {
  if (min !== null && max !== null) return `${groupThousands(min)}–${formatPrice(max)}`;
  if (min !== null) return `od${NBSP}${formatPrice(min)}`;
  if (max !== null) return `do${NBSP}${formatPrice(max)}`;
  return "";
}

/** Czech plural for a number of products: 1 výrobek, 2 výrobky, 5 výrobků. */
export function formatProductCount(count: number): string {
  const noun = count === 1 ? "výrobek" : count >= 2 && count <= 4 ? "výrobky" : "výrobků";
  return `${groupThousands(count)}${NBSP}${noun}`;
}
