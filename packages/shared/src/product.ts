import { z } from "zod";
import { MAX_PRICE_CZK, MAX_STOCK } from "./catalog";
import { optionalText, requiredText, withoutSpaces } from "./text";

/**
 * What a seller fills in about a product. A draft needs only a title and its stock; publishing
 * needs more, see `getMissingDetails`. The limits match the CHECK constraints and
 * `public.save_product()` in supabase/migrations.
 */

export const MAX_VARIANTS = 30;

const stockSchema = z
  .string()
  .transform(withoutSpaces)
  .pipe(
    z
      .string()
      .min(1, "Vyplňte počet kusů")
      .regex(/^[0-9]{1,12}$/, "Zadejte celé číslo")
      .transform(Number)
      .pipe(z.number().max(MAX_STOCK, `Nejvýš ${MAX_STOCK} kusů`)),
  );

const priceSchema = z
  .string()
  // People often write the currency too.
  .transform((value) => withoutSpaces(value).replace(/(,-|Kč)$/i, ""))
  .pipe(
    z
      .string()
      .regex(/^[0-9]{0,12}$/, "Zadejte cenu v celých korunách")
      .transform((value) => (value ? Number(value) : null))
      .pipe(
        z
          .number()
          .min(1, "Cena musí být alespoň 1 Kč")
          .max(MAX_PRICE_CZK, "Cena může být nejvýš 1 000 000 Kč")
          .nullable(),
      ),
  );

/** `category/subcategory`, because a subcategory is known only within its category. */
const subcategorySchema = z.string().transform((value, context) => {
  if (value === "") return null;
  const [categorySlug, subcategorySlug, ...rest] = value.split("/");
  if (!categorySlug || !subcategorySlug || rest.length > 0) {
    context.addIssue({ code: "custom", message: "Vyberte kategorii ze seznamu" });
    return z.NEVER;
  }
  return { categorySlug, subcategorySlug };
});

export function subcategoryValue(categorySlug: string, subcategorySlug: string): string {
  return `${categorySlug}/${subcategorySlug}`;
}

const commonFields = {
  title: requiredText(150, "Vyplňte název").min(2, "Název musí mít alespoň 2 znaky"),
  description: optionalText(5000),
  priceCzk: priceSchema,
  subcategory: subcategorySchema,
  dimensions: optionalText(200),
  materials: z.array(z.string()),
};

export const productDetailsSchema = z.discriminatedUnion("hasOption", [
  z.object({ ...commonFields, hasOption: z.literal(false), stock: stockSchema }),
  z.object({
    ...commonFields,
    hasOption: z.literal(true),
    /** What the customer chooses, e.g. a size. */
    optionName: requiredText(50, "Vyplňte, co si zákazník vybírá"),
    variants: z
      .array(z.object({ value: requiredText(50, "Vyplňte hodnotu"), stock: stockSchema }))
      .min(1, "Přidejte alespoň jednu hodnotu")
      .max(MAX_VARIANTS, `Použijte nejvýš ${MAX_VARIANTS} hodnot`)
      .superRefine((variants, context) => {
        const seen = new Set<string>();
        variants.forEach(({ value }, index) => {
          const key = value.toLocaleLowerCase("cs");
          if (seen.has(key)) {
            context.addIssue({
              code: "custom",
              path: [index, "value"],
              message: "Tuto hodnotu už máte",
            });
          }
          seen.add(key);
        });
      }),
  }),
]);
export type ProductDetails = z.infer<typeof productDetailsSchema>;

type RequiredDetail = "description" | "priceCzk" | "subcategory" | "dimensions" | "materials";

/** Details that a published product must have and this one lacks. Photos are checked elsewhere. */
export function getMissingDetails(details: Pick<ProductDetails, RequiredDetail>): RequiredDetail[] {
  const missing: RequiredDetail[] = [];
  if (!details.description) missing.push("description");
  if (!details.subcategory) missing.push("subcategory");
  if (details.priceCzk === null) missing.push("priceCzk");
  if (!details.dimensions) missing.push("dimensions");
  if (details.materials.length === 0) missing.push("materials");
  return missing;
}
