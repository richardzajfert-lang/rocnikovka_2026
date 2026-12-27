import * as catalog from "@marketplace/shared/catalog-queries";
import type { Category, ListingState, Product } from "@marketplace/shared";
import { cache } from "react";
import { getPublicDb } from "@/lib/supabase/public";

export type { ProductPage } from "@marketplace/shared/catalog-queries";

/**
 * The only module through which the pages read the catalog; the queries are shared with the mobile
 * app. Every page load reads the database: `cache` from React only shares a result within one
 * request (header, footer, metadata and page), never between two.
 */

export const getCategories = cache(async () => catalog.getCategories(await getPublicDb()));

export async function getCategory(slug: string): Promise<Category | null> {
  return (await getCategories()).find((category) => category.slug === slug) ?? null;
}

export const getSeller = cache(async (slug: string) =>
  catalog.getSeller(await getPublicDb(), slug),
);

export const getProduct = cache(async (slug: string) =>
  catalog.getProduct(await getPublicDb(), slug),
);

export async function getCategoryProductCounts() {
  return catalog.getCategoryProductCounts(await getPublicDb());
}

export async function getSellers(limit: number) {
  return catalog.getSellers(await getPublicDb(), limit);
}

export async function getListedSellers() {
  return catalog.getListedSellers(await getPublicDb());
}

export async function getProductsByCategory(categorySlug: string) {
  return catalog.getProductsByCategory(await getPublicDb(), categorySlug);
}

export async function getProductsBySeller(sellerSlug: string, start: number, limit: number) {
  return catalog.getProductsBySeller(await getPublicDb(), sellerSlug, start, limit);
}

export async function getNewestProducts(limit: number) {
  return catalog.getNewestProducts(await getPublicDb(), limit);
}

export async function searchProducts(state: ListingState) {
  return catalog.searchProducts(await getPublicDb(), state);
}

export async function searchSellers(query: string) {
  return catalog.searchSellers(await getPublicDb(), query);
}

export async function getSimilarProducts(product: Product, limit?: number) {
  return catalog.getSimilarProducts(await getPublicDb(), product, limit);
}
