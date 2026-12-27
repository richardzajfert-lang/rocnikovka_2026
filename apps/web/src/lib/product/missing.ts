import { getMissingDetails } from "@marketplace/shared";
import type { OwnProduct } from "./data";

const NAMES = {
  description: "popis",
  subcategory: "kategorie",
  priceCzk: "cena",
  dimensions: "rozměry",
  materials: "materiál",
} as const;

/** What the saved product still needs before publishing; the database checks the same. */
export function getMissingNames(
  product: Pick<
    OwnProduct,
    | "description"
    | "categorySlug"
    | "subcategorySlug"
    | "priceCzk"
    | "dimensions"
    | "materials"
    | "variants"
    | "photos"
  >,
): string[] {
  const { categorySlug, subcategorySlug } = product;
  const details = getMissingDetails({
    ...product,
    subcategory: categorySlug && subcategorySlug ? { categorySlug, subcategorySlug } : null,
  });
  return [
    ...(product.photos.length === 0 ? ["fotka"] : []),
    ...details.map((name) => NAMES[name]),
    ...(product.variants.length === 0 ? ["počet kusů"] : []),
  ];
}
