import {
  catalogSellerSchema,
  productSchema,
  type CatalogSeller,
  type Product,
} from "@marketplace/shared";

/** Columns behind `toProduct`. One literal, so that supabase-js can infer the row type. */
export const PRODUCT_COLUMNS = `
  slug, title, description, price_czk, category_slug, subcategory_slug, dimensions, option_name,
  published_at,
  seller:seller_profiles!inner(slug, name),
  materials:product_materials(material:materials(slug, name, sort_order)),
  variants:product_variants(value, stock, sort_order),
  images:product_images(storage_path, alt_text, sort_order)
` as const;

/** `contact_email` is not readable, so the columns must be named. */
export const SELLER_COLUMNS =
  "slug, name, description, city, craft, quote, logo_path, workshop_path, approved_at, products(count)" as const;

interface Sorted {
  sort_order: number;
}

export interface ProductRow {
  slug: string;
  title: string;
  description: string | null;
  price_czk: number | null;
  category_slug: string | null;
  subcategory_slug: string | null;
  dimensions: string | null;
  option_name: string | null;
  published_at: string | null;
  seller: { slug: string; name: string };
  materials: { material: { slug: string; name: string } & Sorted }[];
  variants: ({ value: string | null; stock: number } & Sorted)[];
  images: ({ storage_path: string; alt_text: string | null } & Sorted)[];
}

export interface SellerRow {
  slug: string;
  name: string;
  description: string | null;
  city: string | null;
  craft: string | null;
  quote: string | null;
  logo_path: string | null;
  workshop_path: string | null;
  approved_at: string | null;
  products: { count: number }[];
}

const byOrder = (a: Sorted, b: Sorted) => a.sort_order - b.sort_order;

/** Published product as the pages use it. Throws when the row breaks the shared schema. */
export function toProduct(row: ProductRow): Product {
  const images = row.images
    .toSorted(byOrder)
    .map(({ storage_path, alt_text }) => ({ path: storage_path, alt: alt_text || row.title }));
  return productSchema.parse({
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    priceCzk: row.price_czk,
    categorySlug: row.category_slug,
    subcategorySlug: row.subcategory_slug,
    seller: row.seller,
    materials: row.materials.map(({ material }) => material).toSorted(byOrder),
    dimensions: row.dimensions,
    optionName: row.option_name,
    variants: row.variants.toSorted(byOrder),
    // Without photos the page shows one grey placeholder.
    images: images.length > 0 ? images : [{ path: null, alt: row.title }],
    publishedAt: row.published_at,
  });
}

export function toSeller(row: SellerRow): CatalogSeller {
  return catalogSellerSchema.parse({
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    city: row.city,
    craft: row.craft,
    quote: row.quote,
    logoPath: row.logo_path,
    workshopPath: row.workshop_path,
    sellingSince: row.approved_at === null ? null : new Date(row.approved_at).getUTCFullYear(),
    productCount: row.products[0]?.count ?? 0,
  });
}
