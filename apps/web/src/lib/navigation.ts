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
export const NEWS = "/novinky";
export const ALL_PRODUCTS = "/vyrobky";
export const SEARCH = "/hledani";
export const SELLERS = "/prodejci";
export const ACCOUNT = "/ucet";
export const BECOME_SELLER = "/stat-se-prodejcem";
export const SHOP_DETAILS = "/ucet/obchod";
export const OWN_PRODUCTS = "/ucet/vyrobky";
export const NEW_PRODUCT = "/ucet/vyrobky/novy";
export const ADMIN_SELLERS = "/admin/prodejci";

export function categoryPath(slug: string): string {
  return `/kategorie/${slug}`;
}

export function productPath(slug: string): string {
  return `/produkt/${slug}`;
}

export function newsPath(page = 1): string {
  return page > 1 ? `${NEWS}?strana=${page}` : NEWS;
}

export function sellersPath(page = 1): string {
  return page > 1 ? `${SELLERS}?strana=${page}` : SELLERS;
}

/** Public profile of a seller. */
export function sellerPath(slug: string, page = 1): string {
  return `/prodejce/${slug}${page > 1 ? `?strana=${page}` : ""}`;
}

/** Editing by the seller; `productPath` is the public page. */
export function ownProductPath(id: string): string {
  return `${OWN_PRODUCTS}/${id}`;
}

export function getCategoryLinks(categories: readonly Category[]): NavLink[] {
  return categories.map(({ name, slug }) => ({ label: name, href: categoryPath(slug) }));
}

export function getMainLinks(categories: readonly Category[]): NavLink[] {
  return [
    { label: "Novinky", href: NEWS },
    ...getCategoryLinks(categories),
    { label: "Prodejci", href: SELLERS },
  ];
}
