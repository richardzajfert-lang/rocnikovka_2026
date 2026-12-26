import type { Category, Product } from "@marketplace/shared";
import { EMPTY_FILTERS, countFacets } from "./filters";
import { getPriceBounds, type PriceBounds } from "./price-range";

export interface Option {
  value: string;
  label: string;
}

/** Everything the filter controls of one category offer. */
export interface FilterOptions {
  products: readonly Product[];
  subcategories: Option[];
  materials: Option[];
  sellers: Option[];
  priceBounds: PriceBounds;
}

/** Options that occur in the products, the most frequent first. */
export function getFilterOptions(
  products: readonly Product[],
  subcategories: Category["subcategories"],
): FilterOptions {
  const counts = countFacets(products, EMPTY_FILTERS);
  const names = {
    materials: new Map(products.flatMap((p) => p.materials).map(({ slug, name }) => [slug, name])),
    sellers: new Map(products.map(({ seller }) => [seller.slug, seller.name])),
  };
  const byCount = (group: keyof typeof names) =>
    [...counts[group]]
      .sort((a, b) => b[1] - a[1])
      .map(([value]) => ({ value, label: names[group].get(value) ?? value }));
  return {
    products,
    subcategories: subcategories.map(({ slug, name }) => ({ value: slug, label: name })),
    materials: byCount("materials"),
    sellers: byCount("sellers"),
    priceBounds: getPriceBounds(products),
  };
}
