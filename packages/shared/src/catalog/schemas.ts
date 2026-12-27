import { z } from "zod";
import { sellerSlugSchema } from "../seller";

/**
 * Public catalog types used by web and mobile.
 *
 * Limits match the CHECK constraints in supabase/migrations (the database is the final
 * authority). The database lets sellers and published products leave some texts empty.
 */

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
/** Slug of a category, subcategory or material. */
const lookupSlugSchema = slugSchema.max(50);

export const MAX_PRICE_CZK = 1_000_000;
/** Pieces of one variant. */
export const MAX_STOCK = 9999;

/** Lookup value with its Czech name, e.g. a material. */
export const materialSchema = z.object({
  slug: lookupSlugSchema,
  name: z.string().min(1).max(100),
});
export type Material = z.infer<typeof materialSchema>;

export const categorySchema = z.object({
  slug: lookupSlugSchema,
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  subcategories: z.array(z.object({ slug: lookupSlugSchema, name: z.string().min(1).max(100) })),
});
export type Category = z.infer<typeof categorySchema>;

/** Publicly visible part of an approved seller. */
export const catalogSellerSchema = z.object({
  slug: sellerSlugSchema,
  name: z.string().min(2).max(100),
  description: z.string().max(2000),
  city: z.string().min(1).max(100).nullable(),
  /** What the seller makes, e.g. "keramika a nádobí". */
  craft: z.string().min(1).max(100).nullable(),
  quote: z.string().min(1).max(300).nullable(),
  /** Paths in the `media` bucket; `null` renders a grey placeholder. */
  logoPath: z.string().max(500).nullable(),
  workshopPath: z.string().max(500).nullable(),
  /** Year of the first approval. */
  sellingSince: z.number().int().nullable(),
  /** Published products. */
  productCount: z.number().int().nonnegative(),
});
export type CatalogSeller = z.infer<typeof catalogSellerSchema>;

export const catalogImageSchema = z.object({
  /** Path in the `media` bucket; `null` renders a grey placeholder. */
  path: z.string().max(500).nullable(),
  alt: z.string().min(1).max(200),
});
export type CatalogImage = z.infer<typeof catalogImageSchema>;

/** One value of the option with its stock; `value` is null for a product without an option. */
export const productVariantSchema = z.object({
  value: z.string().min(1).max(50).nullable(),
  stock: z.number().int().nonnegative().max(MAX_STOCK),
});
export type ProductVariant = z.infer<typeof productVariantSchema>;

export const productSchema = z.object({
  slug: slugSchema.max(100),
  title: z.string().min(2).max(150),
  description: z.string().max(5000),
  /** Whole Czech crowns including VAT. */
  priceCzk: z.number().int().positive().max(MAX_PRICE_CZK),
  categorySlug: lookupSlugSchema,
  subcategorySlug: lookupSlugSchema,
  seller: z.object({ slug: sellerSlugSchema, name: z.string().min(2).max(100) }),
  materials: z.array(materialSchema),
  dimensions: z.string().min(1).max(200),
  /** Name of the one selectable option, e.g. chain length. */
  optionName: z.string().min(1).max(50).nullable(),
  /** A product without variants is sold out. */
  variants: z.array(productVariantSchema),
  images: z.array(catalogImageSchema).min(1),
  /** First publication; the newest products come first. */
  publishedAt: z.iso.datetime({ offset: true }),
});
export type Product = z.infer<typeof productSchema>;
