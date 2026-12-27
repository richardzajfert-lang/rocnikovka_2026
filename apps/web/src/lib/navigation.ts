import type { Category } from "@marketplace/shared";

export interface NavLink {
  label: string;
  href: string;
}

/** Target of every feature that is only visual for now (cart, favorites, terms...). */
export const COMING_SOON = "/pripravujeme";

export const SIGN_IN = "/prihlaseni";
export const SIGN_UP = "/registrace";
export const FORGOTTEN_PASSWORD = "/zapomenute-heslo";
export const NEW_PASSWORD = "/nove-heslo";
export const ACCOUNT = "/ucet";
export const BECOME_SELLER = "/stat-se-prodejcem";
export const SHOP_DETAILS = "/ucet/obchod";
export const ADMIN_SELLERS = "/admin/prodejci";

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
