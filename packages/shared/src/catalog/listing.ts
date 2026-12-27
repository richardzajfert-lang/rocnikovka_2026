import { SORT_LABELS, type SortKey } from "./filters";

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

/** The database refuses control characters and halves of characters such as emoji. */
export function cleanQuery(text: string): string {
  const characters = [...text.replace(/[\s\p{Cc}]+/gu, " ").trim()];
  return characters.slice(0, MAX_QUERY_LENGTH).join("").trim();
}
