"use client";

import type { CatalogState } from "@marketplace/shared";
import { useSearchParams } from "next/navigation";
import { parseCatalogState, toQueryString, type AllowedValues } from "./search-params";

export type UpdateCatalogState = (change: (current: CatalogState) => CatalogState) => void;

/** Listing state stored in the URL. Changes add a history entry without a server request. */
export function useCatalogState(allowed: AllowedValues): [CatalogState, UpdateCatalogState] {
  const state = parseCatalogState(new URLSearchParams(useSearchParams().toString()), allowed);

  function update(change: (current: CatalogState) => CatalogState) {
    // The hook follows the URL with a delay, so quick successive changes start from the URL.
    const { pathname, search } = window.location;
    const next = change(parseCatalogState(new URLSearchParams(search), allowed));
    const query = toQueryString(next);
    if (query !== search) window.history.pushState(null, "", `${pathname}${query}`);
  }

  return [state, update];
}
