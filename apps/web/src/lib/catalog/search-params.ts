import type { PriceRange } from "@marketplace/shared";
import { DEFAULT_SORT, SORT_LABELS, type CatalogState, type SortKey } from "./filters";

/** Values that exist in the current category; anything else in the URL is ignored. */
export interface AllowedValues {
  subcategories: readonly string[];
  materials: readonly string[];
  sellers: readonly string[];
}

function parseList(value: string | null): string[] {
  return [...new Set(value?.split(",") ?? [])];
}

/** Accepts `300-3000`, `300-` and `-3000`; swapped limits are put in order. */
function parsePrice(value: string | null): PriceRange {
  const match = value?.match(/^(\d{1,7})?-(\d{1,7})?$/);
  const min = match?.[1] ? Number(match[1]) : null;
  const max = match?.[2] ? Number(match[2]) : null;
  return min !== null && max !== null && min > max ? { min: max, max: min } : { min, max };
}

function isSortKey(value: string | null): value is SortKey {
  return value !== null && Object.hasOwn(SORT_LABELS, value);
}

/** Reads the listing state from the URL. Never throws; invalid values are dropped. */
export function parseCatalogState(params: URLSearchParams, allowed: AllowedValues): CatalogState {
  const subcategory = params.get("typ");
  const sort = params.get("razeni");
  const page = params.get("strana") ?? "";
  return {
    filters: {
      subcategory:
        subcategory !== null && allowed.subcategories.includes(subcategory) ? subcategory : null,
      materials: parseList(params.get("material")).filter((slug) =>
        allowed.materials.includes(slug),
      ),
      sellers: parseList(params.get("prodejce")).filter((slug) => allowed.sellers.includes(slug)),
      price: parsePrice(params.get("cena")),
    },
    sort: isSortKey(sort) ? sort : DEFAULT_SORT,
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

/** Writes the state as a query string with a leading `?`; defaults are left out. */
export function toQueryString({ filters, sort, page }: CatalogState): string {
  const { subcategory, materials, sellers, price } = filters;
  // Joined by hand because URLSearchParams would encode the commas. All values are URL-safe slugs.
  const parts: string[] = [];
  if (subcategory !== null) parts.push(`typ=${subcategory}`);
  if (materials.length > 0) parts.push(`material=${materials.join(",")}`);
  if (sellers.length > 0) parts.push(`prodejce=${sellers.join(",")}`);
  if (price.min !== null || price.max !== null) {
    parts.push(`cena=${price.min ?? ""}-${price.max ?? ""}`);
  }
  if (sort !== DEFAULT_SORT) parts.push(`razeni=${sort}`);
  if (page > 1) parts.push(`strana=${page}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
