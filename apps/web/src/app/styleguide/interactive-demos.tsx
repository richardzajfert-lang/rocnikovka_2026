"use client";

import { MATERIAL_LABELS, formatPriceRange, type PriceRange as Range } from "@marketplace/shared";
import { useState } from "react";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { FilterSheet } from "@/components/catalog/filter-sheet";
import { Pagination } from "@/components/catalog/pagination";
import { Chip } from "@/components/ui/chip";
import { PriceRange } from "@/components/ui/price-range";
import { SortSelect } from "@/components/ui/sort-select";
import { DEFAULT_SORT, EMPTY_FILTERS, type CatalogFilters } from "@/lib/catalog/filters";
import { getFilterOptions } from "@/lib/catalog/filter-options";
import { products } from "@/mock/products";
import { sellers } from "@/mock/sellers";

export function PriceRangeDemo() {
  const [range, setRange] = useState<Range>({ min: 700, max: 2300 });
  return (
    <div className="w-filters max-w-full">
      <PriceRange bounds={{ min: 200, max: 3400 }} value={range} onCommit={setRange} />
      <p className="mt-4 text-small text-muted" aria-live="polite">
        Vybráno: {formatPriceRange(range) || "bez omezení"}
      </p>
    </div>
  );
}

export function SortSelectDemo() {
  const [sort, setSort] = useState(DEFAULT_SORT);
  return (
    <div className="flex flex-wrap gap-4">
      <SortSelect value={sort} onChange={setSort} />
      <SortSelect compact value={sort} onChange={setSort} className="w-44" />
    </div>
  );
}

export function ChipToggleDemo() {
  const [selected, setSelected] = useState<string[]>(["stribro"]);
  return Object.entries(MATERIAL_LABELS)
    .slice(0, 5)
    .map(([key, label]) => (
      <Chip
        key={key}
        selected={selected.includes(key)}
        onClick={() =>
          setSelected((current) =>
            current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
          )
        }
      >
        {label}
      </Chip>
    ));
}

const DEMO_OPTIONS = getFilterOptions(
  products.filter((product) => product.categorySlug === "sperky"),
  [
    { slug: "nahrdelniky", name: "Náhrdelníky" },
    { slug: "prsteny", name: "Prsteny" },
  ],
  Object.fromEntries(sellers.map(({ slug, name }) => [slug, name])),
);

/** Panel and sheet share one state here. */
export function FilterDemo() {
  const [filters, setFilters] = useState<CatalogFilters>({
    ...EMPTY_FILTERS,
    materials: ["stribro"],
  });
  return (
    <div className="grid items-start gap-10 md:grid-cols-[var(--spacing-filters)_1fr]">
      <FilterPanel options={DEMO_OPTIONS} filters={filters} onChange={setFilters} />
      <div className="space-y-6">
        <ActiveFilters options={DEMO_OPTIONS} filters={filters} onChange={setFilters} />
        <FilterSheet
          options={DEMO_OPTIONS}
          filters={filters}
          onApply={setFilters}
          className="w-44"
        />
      </div>
    </div>
  );
}

export function PaginationDemo() {
  const [page, setPage] = useState(2);
  return <Pagination page={page} pageCount={5} getHref={() => "#vypis"} onSelect={setPage} />;
}
