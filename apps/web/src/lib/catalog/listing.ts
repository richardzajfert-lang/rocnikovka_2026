import { DEFAULT_SORT, SORT_LABELS, type SortKey } from "./filters";

/** Sorting of a listing that the database sorts and pages. */
export type ListingSort = SortKey | "shoda";

export const SEARCH_SORT_LABELS = { shoda: "Podle shody", ...SORT_LABELS } as const;

/** Matches the limit in `get_search_words` in the database. */
export const MAX_QUERY_LENGTH = 100;

export interface ListingState {
  /** Searched text; null in a listing without search, empty when nothing was typed. */
  query: string | null;
  /** Slug, not checked against the database. */
  category: string | null;
  sort: ListingSort;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

function getText(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

/** The database refuses control characters and halves of characters such as emoji. */
function cleanQuery(text: string): string {
  const characters = [...text.replace(/[\s\p{Cc}]+/gu, " ").trim()];
  return characters.slice(0, MAX_QUERY_LENGTH).join("").trim();
}

/** Reads the address. Never throws; invalid values are dropped. */
export function parseListing(params: Params, { search }: { search: boolean }): ListingState {
  const labels = search ? SEARCH_SORT_LABELS : SORT_LABELS;
  const category = getText(params.kategorie);
  const sort = getText(params.razeni);
  const page = getText(params.strana);
  return {
    query: search ? cleanQuery(getText(params.q)) : null,
    category: /^[a-z0-9-]{1,50}$/.test(category) ? category : null,
    sort: Object.hasOwn(labels, sort) ? (sort as ListingSort) : getDefaultSort(search),
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

function getDefaultSort(search: boolean): ListingSort {
  return search ? "shoda" : DEFAULT_SORT;
}

/** Address of a listing; defaults are left out. */
export function listingPath(path: string, { query, category, sort, page }: ListingState): string {
  const params = new URLSearchParams();
  if (query !== null) params.set("q", query);
  if (category !== null) params.set("kategorie", category);
  if (sort !== getDefaultSort(query !== null)) params.set("razeni", sort);
  if (page > 1) params.set("strana", String(page));
  return params.size > 0 ? `${path}?${params}` : path;
}
