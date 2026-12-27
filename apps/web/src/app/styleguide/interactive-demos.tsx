"use client";

import { formatPriceRange, type PriceRange as Range } from "@marketplace/shared";
import { useState } from "react";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { FilterSheet } from "@/components/catalog/filter-sheet";
import { Pagination } from "@/components/catalog/pagination";
import { Chip, ChipRadioGroup } from "@/components/ui/chip";
import { PriceRange } from "@/components/ui/price-range";
import { SortSelect } from "@/components/ui/sort-select";
import {
  DEFAULT_SORT,
  EMPTY_FILTERS,
  SORT_LABELS,
  toggle,
  type CatalogFilters,
} from "@/lib/catalog/filters";
import { getFilterOptions } from "@/lib/catalog/filter-options";
import { SAMPLE_PRODUCTS } from "@/lib/catalog/samples";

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
      <SortSelect labels={SORT_LABELS} value={sort} onChange={setSort} />
      <SortSelect labels={SORT_LABELS} compact value={sort} onChange={setSort} className="w-44" />
    </div>
  );
}

export function ChipToggleDemo() {
  const [selected, setSelected] = useState<string[]>(["Stříbro"]);
  return ["Stříbro", "Dřevo", "Kůže", "Přírodní kámen", "Len"].map((label) => (
    <Chip
      key={label}
      selected={selected.includes(label)}
      onClick={() => setSelected((current) => toggle(current, label))}
    >
      {label}
    </Chip>
  ));
}

export function ChipRadioDemo() {
  const [value, setValue] = useState("45 cm");
  return (
    <ChipRadioGroup
      legend="Délka řetízku"
      name="delka"
      options={[{ value: "40 cm" }, { value: "45 cm" }, { value: "50 cm", soldOut: true }]}
      value={value}
      onChange={setValue}
    />
  );
}

const DEMO_OPTIONS = getFilterOptions(SAMPLE_PRODUCTS, [
  { slug: "nahrdelniky", name: "Náhrdelníky" },
  { slug: "prsteny", name: "Prsteny" },
]);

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
