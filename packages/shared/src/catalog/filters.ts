import type { PriceRange } from "../price";
import type { Product } from "./schemas";

export const SORT_LABELS = {
  nejnovejsi: "Nejnovější",
  "cena-asc": "Od nejlevnějšího",
  "cena-desc": "Od nejdražšího",
  nazev: "Podle názvu",
} as const;

export type SortKey = keyof typeof SORT_LABELS;
export const DEFAULT_SORT: SortKey = "nejnovejsi";

export interface CatalogFilters {
  subcategory: string | null;
  /** Slugs. */
  materials: string[];
  sellers: string[];
  price: PriceRange;
}

/** Changes the latest filters, so that quick successive changes add up. */
export type UpdateFilters = (change: (current: CatalogFilters) => CatalogFilters) => void;

/** Everything about a product listing that is stored in the URL. */
export interface CatalogState {
  filters: CatalogFilters;
  sort: SortKey;
  page: number;
}

export const EMPTY_FILTERS: CatalogFilters = {
  subcategory: null,
  materials: [],
  sellers: [],
  price: { min: null, max: null },
};

/** Filter groups that can be left out when counting options. */
type FilterGroup = keyof CatalogFilters;

/**
 * Values within one group are alternatives (OR), groups are combined (AND).
 * `except` skips one group.
 */
export function filterProducts(
  products: readonly Product[],
  filters: CatalogFilters,
  except?: FilterGroup,
): Product[] {
  const { subcategory, materials, sellers, price } = filters;
  const checks: Record<FilterGroup, (product: Product) => boolean> = {
    subcategory: (p) => subcategory === null || p.subcategorySlug === subcategory,
    materials: (p) =>
      materials.length === 0 || p.materials.some(({ slug }) => materials.includes(slug)),
    sellers: (p) => sellers.length === 0 || sellers.includes(p.seller.slug),
    price: (p) =>
      (price.min === null || p.priceCzk >= price.min) &&
      (price.max === null || p.priceCzk <= price.max),
  };
  const active = (Object.keys(checks) as FilterGroup[]).filter((group) => group !== except);
  return products.filter((product) => active.every((group) => checks[group](product)));
}

const czech = new Intl.Collator("cs");

/** ISO dates with the same offset sort correctly as plain strings. */
function byNewest(a: Product, b: Product): number {
  return a.publishedAt < b.publishedAt ? 1 : a.publishedAt > b.publishedAt ? -1 : 0;
}

const COMPARATORS: Record<SortKey, (a: Product, b: Product) => number> = {
  nejnovejsi: byNewest,
  "cena-asc": (a, b) => a.priceCzk - b.priceCzk || byNewest(a, b),
  "cena-desc": (a, b) => b.priceCzk - a.priceCzk || byNewest(a, b),
  nazev: (a, b) => czech.compare(a.title, b.title),
};

export function sortProducts(products: readonly Product[], sort: SortKey): Product[] {
  return [...products].sort(COMPARATORS[sort]);
}

export interface FacetCounts {
  materials: Map<string, number>;
  sellers: Map<string, number>;
}

function countValues<T>(values: T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

/**
 * Number of products for each option, given the filters in the other groups.
 * Options without products are missing from the map.
 */
export function countFacets(products: readonly Product[], filters: CatalogFilters): FacetCounts {
  return {
    materials: countValues(
      filterProducts(products, filters, "materials").flatMap((p) =>
        p.materials.map(({ slug }) => slug),
      ),
    ),
    sellers: countValues(filterProducts(products, filters, "sellers").map((p) => p.seller.slug)),
  };
}

/** Adds a missing value or removes a present one. */
export function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

/** Selected values; the price range counts as one filter. */
export function countActiveFilters(filters: CatalogFilters): number {
  const { subcategory, materials, sellers, price } = filters;
  const hasPrice = price.min !== null || price.max !== null;
  return (subcategory !== null ? 1 : 0) + materials.length + sellers.length + (hasPrice ? 1 : 0);
}

export const PAGE_SIZE = 12;

export interface Page<T> {
  items: T[];
  /** Current page, moved into the valid range. */
  page: number;
  pageCount: number;
  total: number;
}

export function paginate<T>(items: readonly T[], page: number, pageSize = PAGE_SIZE): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageCount,
    total: items.length,
  };
}
