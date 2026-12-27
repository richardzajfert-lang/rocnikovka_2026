"use client";

import type { ListingSort, ListingState } from "@marketplace/shared";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { SortSelect } from "@/components/ui/sort-select";
import { listingPath } from "@/lib/catalog/listing";

interface ListingSortSelectProps {
  path: string;
  state: ListingState;
  labels: Partial<Record<ListingSort, string>>;
}

/** Sorting of a listing rendered by the server: opens its address with the chosen order. */
export function ListingSortSelect({ path, state, labels }: ListingSortSelectProps) {
  const router = useRouter();
  // Shows the choice at once, before the new page arrives.
  const [sort, showSort] = useOptimistic(state.sort);
  return (
    <SortSelect
      labels={labels}
      value={sort}
      onChange={(next) =>
        startTransition(() => {
          showSort(next);
          router.push(listingPath(path, { ...state, sort: next, page: 1 }), { scroll: false });
        })
      }
    />
  );
}
