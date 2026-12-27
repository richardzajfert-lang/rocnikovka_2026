import { type ProductDetails } from "@marketplace/shared";

/** Input of `productDetailsSchema` read from the form. */
export function readProductForm(data: FormData) {
  const text = (name: string) => {
    const value = data.get(name);
    return typeof value === "string" ? value : "";
  };
  const texts = (name: string) =>
    data.getAll(name).filter((value): value is string => typeof value === "string");

  const common = {
    title: text("title"),
    description: text("description"),
    priceCzk: text("priceCzk"),
    subcategory: text("subcategory"),
    dimensions: text("dimensions"),
    materials: texts("materials"),
  };
  if (!data.has("hasOption")) return { ...common, hasOption: false, stock: text("stock") };

  const stocks = texts("variantStock");
  return {
    ...common,
    hasOption: true,
    optionName: text("optionName"),
    variants: texts("variantValue").map((value, index) => ({ value, stock: stocks[index] ?? "" })),
  };
}

interface ValidationError {
  issues: readonly { path: readonly PropertyKey[]; message: string }[];
}

/** First message for each field; fields of a variant are named like `variants.0.value`. */
export function getProductErrors(error: ValidationError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const { path, message } of error.issues) errors[path.join(".")] ??= message;
  return errors;
}

export const MISSING_MESSAGES = {
  description: "Zveřejněný výrobek potřebuje popis",
  subcategory: "Zveřejněný výrobek potřebuje kategorii",
  priceCzk: "Zveřejněný výrobek potřebuje cenu",
  dimensions: "Zveřejněný výrobek potřebuje rozměry",
  materials: "Zveřejněný výrobek potřebuje alespoň jeden materiál",
} as const;

/** Arguments of `public.save_product`. A missing argument is stored as null. */
export function toProductArgs(details: ProductDetails) {
  return {
    p_title: details.title,
    p_description: details.description ?? undefined,
    p_price_czk: details.priceCzk ?? undefined,
    p_category_slug: details.subcategory?.categorySlug,
    p_subcategory_slug: details.subcategory?.subcategorySlug,
    p_dimensions: details.dimensions ?? undefined,
    p_materials: details.materials,
    p_option_name: details.hasOption ? details.optionName : undefined,
    p_variants: details.hasOption ? details.variants : [{ value: null, stock: details.stock }],
  };
}
