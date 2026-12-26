import type { CatalogSeller, Category, Product } from "@marketplace/shared";
import type { CardContext } from "@/components/catalog/product-grid";
import { categories } from "@/mock/categories";
import { favoriteProductSlugs, featuredProductSlugs, products } from "@/mock/products";
import { sellers } from "@/mock/sellers";

/**
 * The only module that reads the sample data. The functions are async so that Supabase
 * queries can replace them without changing the pages.
 */

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getCategory(slug: string): Promise<Category | null> {
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getSellers(): Promise<CatalogSeller[]> {
  return sellers;
}

export async function getSeller(slug: string): Promise<CatalogSeller | null> {
  return sellers.find((seller) => seller.slug === slug) ?? null;
}

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProduct(slug: string): Promise<Product | null> {
  return products.find((product) => product.slug === slug) ?? null;
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  return products.filter((product) => product.categorySlug === categorySlug);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return featuredProductSlugs.flatMap((slug) => products.filter((p) => p.slug === slug));
}

export async function countProductsBySeller(sellerSlug: string): Promise<number> {
  return products.filter((product) => product.sellerSlug === sellerSlug).length;
}

/** Other products from the same category; the same subcategory comes first. */
export async function getSimilarProducts(product: Product, limit = 4): Promise<Product[]> {
  const others = products.filter(
    (other) => other.categorySlug === product.categorySlug && other.slug !== product.slug,
  );
  const isSameType = (other: Product) => other.subcategorySlug === product.subcategorySlug;
  return [...others.filter(isSameType), ...others.filter((p) => !isSameType(p))].slice(0, limit);
}

/** Seller names and favorites needed to render product cards. */
export async function getCardContext(): Promise<CardContext> {
  return {
    sellerNames: Object.fromEntries(sellers.map(({ slug, name }) => [slug, name])),
    favoriteSlugs: favoriteProductSlugs,
  };
}
