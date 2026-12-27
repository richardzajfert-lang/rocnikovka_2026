import type { Material } from "@marketplace/shared";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/user";
import { ACCOUNT } from "@/lib/navigation";
import { getUserDb } from "@/lib/supabase/user";

export const PRODUCTS_PER_PAGE = 50;

/** Row of the seller's list. */
export interface OwnProductItem {
  id: string;
  title: string;
  priceCzk: number | null;
  isPublished: boolean;
  stock: number;
  /** Path of the main photo. */
  image: string | null;
}

export interface OwnPhoto {
  id: string;
  path: string;
  description: string | null;
}

export interface OwnProduct {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  priceCzk: number | null;
  categorySlug: string | null;
  subcategorySlug: string | null;
  dimensions: string | null;
  optionName: string | null;
  isPublished: boolean;
  materials: string[];
  variants: { value: string | null; stock: number }[];
  /** In their order, the first one is the main photo. */
  photos: OwnPhoto[];
}

/**
 * For pages and actions with products. Returns the id of the seller. Everyone who may not sell
 * goes to the account, which shows the state of the application.
 */
export async function requireApprovedSeller(path: string): Promise<string> {
  const user = await requireUser(path);
  const db = await getUserDb();
  const { data, error } = await db
    .from("seller_profiles")
    .select("id")
    .eq("owner_id", user.id)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw new Error(`Seller not loaded: ${error.code}`);
  return data?.id ?? redirect(ACCOUNT);
}

export async function countOwnProducts(sellerId: string): Promise<number> {
  const db = await getUserDb();
  const { count, error } = await db
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("seller_id", sellerId);
  if (error || count === null) throw new Error(`Products not counted: ${error?.code}`);
  return count;
}

/** From the newest. The seller is always given: RLS also shows published products of others. */
export async function getOwnProducts(sellerId: string, page: number): Promise<OwnProductItem[]> {
  const db = await getUserDb();
  const start = (page - 1) * PRODUCTS_PER_PAGE;
  const { data, error } = await db
    .from("products")
    .select(
      "id, title, price_czk, is_published, variants:product_variants(stock), images:product_images(storage_path)",
    )
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false })
    .order("id")
    .order("sort_order", { referencedTable: "images" })
    .limit(1, { referencedTable: "images" })
    .range(start, start + PRODUCTS_PER_PAGE - 1);
  if (error) throw new Error(`Products not loaded: ${error.code}`);
  return data.map((product) => ({
    id: product.id,
    title: product.title,
    priceCzk: product.price_czk,
    isPublished: product.is_published,
    stock: product.variants.reduce((total, { stock }) => total + stock, 0),
    image: product.images[0]?.storage_path ?? null,
  }));
}

export async function getOwnProduct(sellerId: string, id: string): Promise<OwnProduct | null> {
  const db = await getUserDb();
  const { data, error } = await db
    .from("products")
    .select(
      "id, slug, title, description, price_czk, category_slug, subcategory_slug, dimensions, option_name, is_published, materials:product_materials(material_slug), variants:product_variants(value, stock), images:product_images(id, storage_path, alt_text)",
    )
    .eq("id", id)
    .eq("seller_id", sellerId)
    .order("sort_order", { referencedTable: "variants" })
    .order("sort_order", { referencedTable: "images" })
    .maybeSingle();
  if (error) throw new Error(`Product not loaded: ${error.code}`);
  return (
    data && {
      id: data.id,
      slug: data.slug,
      title: data.title,
      description: data.description,
      priceCzk: data.price_czk,
      categorySlug: data.category_slug,
      subcategorySlug: data.subcategory_slug,
      dimensions: data.dimensions,
      optionName: data.option_name,
      isPublished: data.is_published,
      materials: data.materials.map(({ material_slug }) => material_slug),
      variants: data.variants,
      photos: data.images.map(({ id: photoId, storage_path, alt_text }) => ({
        id: photoId,
        path: storage_path,
        description: alt_text,
      })),
    }
  );
}

/** Null when the seller has no such product. */
export async function countPhotos(sellerId: string, productId: string): Promise<number | null> {
  const db = await getUserDb();
  const { data, error } = await db
    .from("products")
    .select("images:product_images(count)")
    .eq("id", productId)
    .eq("seller_id", sellerId)
    .maybeSingle();
  if (error) throw new Error(`Photos not counted: ${error.code}`);
  return data && (data.images[0]?.count ?? 0);
}

/** All materials to choose from. */
export async function getMaterials(): Promise<Material[]> {
  const db = await getUserDb();
  const { data, error } = await db.from("materials").select("slug, name").order("sort_order");
  if (error) throw new Error(`Materials not loaded: ${error.code}`);
  return data;
}
