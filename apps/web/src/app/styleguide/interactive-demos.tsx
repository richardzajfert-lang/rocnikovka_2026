"use client";

import { MATERIAL_LABELS, formatPriceRange, type PriceRange as Range } from "@marketplace/shared";
import { useState } from "react";
import { Chip } from "@/components/ui/chip";
import { PriceRange } from "@/components/ui/price-range";
import { SortSelect } from "@/components/ui/sort-select";
import { DEFAULT_SORT } from "@/lib/catalog/filters";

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
  return <SortSelect value={sort} onChange={setSort} />;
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
