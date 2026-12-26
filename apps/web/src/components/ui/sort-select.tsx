"use client";

import { SORT_LABELS, type SortKey } from "@/lib/catalog/filters";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface SortSelectProps {
  value: SortKey;
  onChange: (value: SortKey) => void;
  className?: string;
}

/** Native select, so that phones show their own picker. */
export function SortSelect({ value, onChange, className }: SortSelectProps) {
  return (
    <label
      className={cn(
        "relative inline-flex min-h-10.5 items-center rounded-pill border border-ink bg-paper text-small font-semibold",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
        className,
      )}
    >
      <span className="pointer-events-none pl-4.5">Řadit:</span>
      <select
        value={value}
        onChange={(event) => {
          const next = Object.keys(SORT_LABELS).find((key) => key === event.target.value);
          if (next) onChange(next as SortKey);
        }}
        className="min-h-10 min-w-0 grow cursor-pointer appearance-none self-stretch bg-transparent pr-12 pl-1 outline-none field-sizing-content"
      >
        {Object.entries(SORT_LABELS).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        size={18}
        className="pointer-events-none absolute inset-y-0 right-4.5 my-auto"
      />
    </label>
  );
}
