import {
  categorySchema,
  type CatalogSeller,
  type Category,
  type Product,
} from "@marketplace/shared";
import { cache } from "react";
import { getPublicDb } from "@/lib/supabase/public";
import { PRODUCT_COLUMNS, SELLER_COLUMNS, toProduct, toSeller } from "./rows";
import { sortByName } from "./seller-order";

type Db = Awaited<ReturnType<typeof getPublicDb>>;

/**
 * The only module that reads the catalog. Every page load reads the database: `cache` from React
 * only shares a result within one request (header, footer, metadata and page), never between two.
 */

function unwrap<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(`Catalog query failed: ${error.message}`);
  return data as NonNullable<T>;
}

// The builders are awaited by the callers: returning them from an async function would run them.
// RLS already hides drafts from visitors; the filters keep them out for everyone else too.
const publishedProducts = (db: Db) =>
  db.from("products").select(PRODUCT_COLUMNS).eq("is_published", true);
const approvedSellers = (db: Db) =>
  db
    .from("seller_profiles")
    .select(SELLER_COLUMNS)
    .eq("status", "approved")
    .eq("products.is_published", true);
/** Approved sellers with at least one published product; `listed` only filters the rows. */
const listedSellers = (db: Db) =>
  db
    .from("seller_profiles")
    .select(`${SELLER_COLUMNS}, listed:products!inner()`)
    .eq("status", "approved")
    .eq("products.is_published", true)
    .eq("listed.is_published", true);

export const getCategories = cache(async (): Promise<Category[]> => {
  const db = await getPublicDb();
  const rows = unwrap(
    await db
      .from("categories")
      .select("slug, name, description, subcategories(slug, name)")
      .order("sort_order")
      .order("sort_order", { referencedTable: "subcategories" }),
  );
  return categorySchema.array().parse(rows);
});

export async function getCategory(slug: string): Promise<Category | null> {
  return (await getCategories()).find((category) => category.slug === slug) ?? null;
}

/** Number of published products by category slug. */
export async function getCategoryProductCounts(): Promise<Map<string, number>> {
  const db = await getPublicDb();
  const rows = unwrap(
    await db
      .from("subcategories")
      .select("category_slug, products(count)")
      .eq("products.is_published", true),
  );
  const counts = new Map<string, number>();
  for (const { category_slug, products } of rows) {
    counts.set(category_slug, (counts.get(category_slug) ?? 0) + (products[0]?.count ?? 0));
  }
  return counts;
}

/** Sellers for the homepage, the longest selling first. */
export async function getSellers(limit: number): Promise<CatalogSeller[]> {
  const query = listedSellers(await getPublicDb());
  return unwrap(await query.order("approved_at").order("slug").limit(limit)).map(toSeller);
}

/**
 * All sellers with something to buy, by name. The API returns at most 1000 rows, so sorting has
 * to move into the database before there are that many sellers.
 */
export async function getListedSellers(): Promise<CatalogSeller[]> {
  return sortByName(unwrap(await listedSellers(await getPublicDb())).map(toSeller));
}

/** Any approved seller, also one who has not published anything yet. */
export const getSeller = cache(async (slug: string): Promise<CatalogSeller | null> => {
  const [row] = unwrap(await approvedSellers(await getPublicDb()).eq("slug", slug));
  return row ? toSeller(row) : null;
});

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const [row] = unwrap(await publishedProducts(await getPublicDb()).eq("slug", slug));
  return row ? toProduct(row) : null;
});

/**
 * All products of a category; the browser filters them. The API returns at most 1000 rows, so
 * filtering has to move into the query before a category grows that big.
 */
export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const query = publishedProducts(await getPublicDb()).eq("category_slug", categorySlug);
  return unwrap(await query.order("created_at", { ascending: false })).map(toProduct);
}

/** One page of the seller's products, the newest first. */
export async function getProductsBySeller(
  sellerSlug: string,
  start: number,
  limit: number,
): Promise<Product[]> {
  const query = publishedProducts(await getPublicDb()).eq("seller.slug", sellerSlug);
  const rows = await query
    .order("created_at", { ascending: false })
    // Keeps the pages apart when more products have the same time.
    .order("slug")
    .range(start, start + limit - 1);
  return unwrap(rows).map(toProduct);
}

export async function getNewestProducts(limit: number): Promise<Product[]> {
  const query = publishedProducts(await getPublicDb());
  return unwrap(await query.order("created_at", { ascending: false }).limit(limit)).map(toProduct);
}

/** Other products from the same category; the same subcategory comes first. */
export async function getSimilarProducts(product: Product, limit = 4): Promise<Product[]> {
  const db = await getPublicDb();
  const inCategory = () =>
    publishedProducts(db)
      .eq("category_slug", product.categorySlug)
      .order("created_at", { ascending: false })
      .limit(limit);
  const [sameType, others] = await Promise.all([
    inCategory().eq("subcategory_slug", product.subcategorySlug).neq("slug", product.slug),
    inCategory().neq("subcategory_slug", product.subcategorySlug),
  ]);
  return [...unwrap(sameType), ...unwrap(others)].slice(0, limit).map(toProduct);
}
