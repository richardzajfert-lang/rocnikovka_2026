import { z } from "zod";
import { sellerSlugSchema } from "./seller";

/**
 * Public catalog types used by web and mobile.
 *
 * Limits match the CHECK constraints in supabase/migrations (the database is the final
 * authority). The website does not read the database yet, see docs/tasks/002-databaze-katalog.md.
 */

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
/** Slug of a category, subcategory or material. */
const lookupSlugSchema = slugSchema.max(50);

export const MAX_PRICE_CZK = 1_000_000;
/** Pieces of one variant. */
export const MAX_STOCK = 9999;

/** Materials offered as a filter: slug used in URLs and the Czech label. */
export const MATERIAL_LABELS = {
  stribro: "Stříbro",
  drevo: "Dřevo",
  kuze: "Kůže",
  "prirodni-kamen": "Přírodní kámen",
  len: "Len",
  vlna: "Vlna",
  hlina: "Hlína",
  papir: "Papír",
} as const;

export type Material = keyof typeof MATERIAL_LABELS;
export const MATERIALS = Object.keys(MATERIAL_LABELS) as Material[];
export const materialSchema = z.enum(MATERIALS);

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
  city: z.string().min(1).max(100),
  /** What the seller makes, e.g. "keramika a nádobí". */
  craft: z.string().min(1).max(100),
  quote: z.string().min(1).max(300),
  sellingSince: z.number().int(),
});
export type CatalogSeller = z.infer<typeof catalogSellerSchema>;

export const catalogImageSchema = z.object({
  /** Path in the `media` bucket; `null` renders a grey placeholder. */
  path: z.string().max(500).nullable(),
  alt: z.string().min(1).max(200),
});
export type CatalogImage = z.infer<typeof catalogImageSchema>;

export const productSchema = z.object({
  slug: slugSchema.max(100),
  title: z.string().min(2).max(150),
  description: z.string().max(5000),
  /** Whole Czech crowns including VAT. */
  priceCzk: z.number().int().positive().max(MAX_PRICE_CZK),
  categorySlug: lookupSlugSchema,
  subcategorySlug: lookupSlugSchema,
  sellerSlug: sellerSlugSchema,
  materials: z.array(materialSchema).min(1),
  dimensions: z.string().min(1).max(200),
  /** One selectable option, e.g. chain length. */
  option: z
    .object({ name: z.string().min(1).max(50), values: z.array(z.string().min(1).max(50)).min(2) })
    .nullable(),
  stock: z.number().int().nonnegative().max(MAX_STOCK),
  images: z.array(catalogImageSchema).min(1),
  createdAt: z.iso.datetime(),
});
export type Product = z.infer<typeof productSchema>;
