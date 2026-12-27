import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
import type { ListingSort, ListingState } from "./listing";
import { PRODUCT_COLUMNS, SELLER_COLUMNS, toProduct, toSeller } from "./rows";
import { categorySchema, type CatalogSeller, type Category, type Product } from "./schemas";
import { sortByName } from "./seller-order";

type Db = SupabaseClient<Database>;

/**
 * All reading of the public catalog, used by web and mobile. The caller passes a client that is not
 * signed in, so the database shows only what every visitor may see.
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

export async function getCategories(db: Db): Promise<Category[]> {
  const rows = unwrap(
    await db
      .from("categories")
      .select("slug, name, description, subcategories(slug, name)")
      .order("sort_order")
      .order("sort_order", { referencedTable: "subcategories" }),
  );
  return categorySchema.array().parse(rows);
}

/** Number of published products by category slug. */
export async function getCategoryProductCounts(db: Db): Promise<Map<string, number>> {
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
export async function getSellers(db: Db, limit: number): Promise<CatalogSeller[]> {
  const query = listedSellers(db);
  return unwrap(await query.order("approved_at").order("slug").limit(limit)).map(toSeller);
}

/**
 * All sellers with something to buy, by name. The API returns at most 1000 rows, so sorting has
 * to move into the database before there are that many sellers.
 */
export async function getListedSellers(db: Db): Promise<CatalogSeller[]> {
  return sortByName(unwrap(await listedSellers(db)).map(toSeller));
}

/** Any approved seller, also one who has not published anything yet. */
export async function getSeller(db: Db, slug: string): Promise<CatalogSeller | null> {
  const [row] = unwrap(await approvedSellers(db).eq("slug", slug));
  return row ? toSeller(row) : null;
}

export async function getProduct(db: Db, slug: string): Promise<Product | null> {
  const [row] = unwrap(await publishedProducts(db).eq("slug", slug));
  return row ? toProduct(row) : null;
}

/**
 * All products of a category; the browser filters them. The API returns at most 1000 rows, so
 * filtering has to move into the query before a category grows that big.
 */
export async function getProductsByCategory(db: Db, categorySlug: string): Promise<Product[]> {
  const query = publishedProducts(db).eq("category_slug", categorySlug);
  return unwrap(await query.order("published_at", { ascending: false })).map(toProduct);
}

/** One page of the seller's products, the newest first. */
export async function getProductsBySeller(
  db: Db,
  sellerSlug: string,
  start: number,
  limit: number,
): Promise<Product[]> {
  const query = publishedProducts(db).eq("seller.slug", sellerSlug);
  const rows = await query
    .order("published_at", { ascending: false })
    // Keeps the pages apart when more products have the same time.
    .order("slug")
    .range(start, start + limit - 1);
  return unwrap(rows).map(toProduct);
}

export async function getNewestProducts(db: Db, limit: number): Promise<Product[]> {
  const query = publishedProducts(db);
  return unwrap(await query.order("published_at", { ascending: false }).limit(limit)).map(
    toProduct,
  );
}

export interface ProductPage {
  products: Product[];
  total: number;
  /** Current page, moved into the valid range. */
  page: number;
  pageCount: number;
  /** Slugs of all categories with a result, whatever category is chosen. */
  categories: string[];
}

const LISTING_PAGE_SIZE = 24;

/** Orders of the database function `search_products`. */
const SEARCH_ORDERS: Record<ListingSort, string> = {
  shoda: "relevance",
  nejnovejsi: "newest",
  "cena-asc": "price_asc",
  "cena-desc": "price_desc",
  nazev: "title",
};

/** Puts rows into the order of the slugs. A product hidden meanwhile is left out. */
function pickBySlug<T extends { slug: string }>(rows: readonly T[], slugs: readonly string[]): T[] {
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  return slugs.flatMap((slug) => bySlug.get(slug) ?? []);
}

/** One page of products found by the database (ADR 0006); all products without a query. */
export async function searchProducts(db: Db, state: ListingState): Promise<ProductPage> {
  const found = unwrap(
    await db
      .rpc("search_products", {
        p_query: state.query ?? undefined,
        p_category: state.category ?? undefined,
        p_sort: SEARCH_ORDERS[state.sort],
        p_page: state.page,
        p_page_size: LISTING_PAGE_SIZE,
      })
      .single(),
  );
  const rows =
    found.slugs.length > 0 ? unwrap(await publishedProducts(db).in("slug", found.slugs)) : [];
  return {
    products: pickBySlug(rows.map(toProduct), found.slugs),
    total: found.total,
    page: found.page,
    pageCount: Math.ceil(found.total / LISTING_PAGE_SIZE),
    categories: found.categories,
  };
}

/** At most three sellers, the best match first. */
export async function searchSellers(db: Db, query: string): Promise<CatalogSeller[]> {
  const slugs = unwrap(await db.rpc("search_sellers", { p_query: query, p_limit: 3 }));
  if (slugs.length === 0) return [];
  return pickBySlug(unwrap(await approvedSellers(db).in("slug", slugs)).map(toSeller), slugs);
}

/** Other products from the same category; the same subcategory comes first. */
export async function getSimilarProducts(db: Db, product: Product, limit = 4): Promise<Product[]> {
  const inCategory = () =>
    publishedProducts(db)
      .eq("category_slug", product.categorySlug)
      .order("published_at", { ascending: false })
      .limit(limit);
  const [sameType, others] = await Promise.all([
    inCategory().eq("subcategory_slug", product.subcategorySlug).neq("slug", product.slug),
    inCategory().neq("subcategory_slug", product.subcategorySlug),
  ]);
  return [...unwrap(sameType), ...unwrap(others)].slice(0, limit).map(toProduct);
}
