import type { Category } from "@marketplace/shared";

export interface NavLink {
  label: string;
  href: string;
}

/** Target of every feature that is only visual for now (cart, login, favorites...). */
export const COMING_SOON = "/pripravujeme";

export function categoryPath(slug: string): string {
  return `/kategorie/${slug}`;
}

export function productPath(slug: string): string {
  return `/produkt/${slug}`;
}

export function getCategoryLinks(categories: readonly Category[]): NavLink[] {
  return categories.map(({ name, slug }) => ({ label: name, href: categoryPath(slug) }));
}

export function getMainLinks(categories: readonly Category[]): NavLink[] {
  return [
    { label: "Novinky", href: COMING_SOON },
    ...getCategoryLinks(categories),
    { label: "Prodejci", href: COMING_SOON },
  ];
}
