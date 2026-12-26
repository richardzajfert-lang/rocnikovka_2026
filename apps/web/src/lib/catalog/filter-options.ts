import { MATERIAL_LABELS, type Category, type Material, type Product } from "@marketplace/shared";
import { EMPTY_FILTERS, countFacets } from "./filters";
import { getPriceBounds, type PriceBounds } from "./price-range";

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

/** Everything the filter controls of one category offer. */
export interface FilterOptions {
  products: readonly Product[];
  subcategories: Option[];
  materials: Option<Material>[];
  sellers: Option[];
  priceBounds: PriceBounds;
}

/** Options that occur in the products, the most frequent first. */
export function getFilterOptions(
  products: readonly Product[],
  subcategories: Category["subcategories"],
  sellerNames: Readonly<Record<string, string>>,
): FilterOptions {
  const counts = countFacets(products, EMPTY_FILTERS);
  const byCount = <T>(map: Map<T, number>) => [...map].sort((a, b) => b[1] - a[1]);
  return {
    products,
    subcategories: subcategories.map(({ slug, name }) => ({ value: slug, label: name })),
    materials: byCount(counts.materials).map(([value]) => ({
      value,
      label: MATERIAL_LABELS[value],
    })),
    sellers: byCount(counts.sellers).map(([value]) => ({
      value,
      label: sellerNames[value] ?? value,
    })),
    priceBounds: getPriceBounds(products),
  };
}
