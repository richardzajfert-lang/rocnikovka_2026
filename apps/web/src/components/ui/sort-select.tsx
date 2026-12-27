"use client";

import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface SortSelectProps<Key extends string> {
  /** Names of the offered orders by their keys. */
  labels: Partial<Record<Key, string>>;
  value: Key;
  onChange: (value: Key) => void;
  /** Shows only "Řazení" on the button, for small screens. */
  compact?: boolean;
  className?: string;
}

/** Native select, so that phones show their own picker. */
export function SortSelect<Key extends string>({
  labels,
  value,
  onChange,
  compact = false,
  className,
}: SortSelectProps<Key>) {
  return (
    <label
      className={cn(
        "relative inline-flex min-h-10.5 items-center rounded-pill hovered:bg-surface border border-ink bg-paper text-small font-semibold",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
        className,
      )}
    >
      {compact ? (
        <span className="flex grow items-center justify-center gap-3 text-body">
          Řazení
          <Icon name="chevron-down" size={18} />
        </span>
      ) : (
        <span className="pointer-events-none pl-4.5">Řadit:</span>
      )}
      <select
        value={value}
        onChange={(event) => {
          const next = Object.keys(labels).find((key) => key === event.target.value);
          if (next) onChange(next as Key);
        }}
        className={cn(
          "cursor-pointer appearance-none bg-transparent outline-none",
          compact
            ? "absolute inset-0 text-body opacity-0"
            : "min-h-10 min-w-0 grow self-stretch pr-12 pl-1 field-sizing-content",
        )}
      >
        {Object.entries<string | undefined>(labels).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      {!compact && (
        <Icon
          name="chevron-down"
          size={18}
          className="pointer-events-none absolute inset-y-0 right-4.5 my-auto"
        />
      )}
    </label>
  );
}
