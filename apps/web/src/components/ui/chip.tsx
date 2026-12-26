import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-pill border text-small font-semibold whitespace-nowrap transition-colors";
const SIZES = { md: "min-h-10 px-5", sm: "min-h-8 px-3.5" } as const;
const SELECTED = "border-ink bg-ink text-paper hovered:bg-ink-2";
const UNSELECTED = "border-ink bg-paper text-ink hovered:bg-surface";

type ChipProps = {
  selected?: boolean;
  size?: keyof typeof SIZES;
  children: ReactNode;
} & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href" | "children">)
  | ({ href?: undefined } & Omit<ComponentProps<"button">, "children">)
);

/**
 * Rounded toggle; a selected chip shows "×". With `href` it is a link, which suits filters
 * stored in the URL.
 */
export function Chip({ selected = false, size = "md", className, children, ...props }: ChipProps) {
  const classes = cn(BASE, SIZES[size], className);
  const content = (
    <>
      {children}
      {selected && <span aria-hidden="true">×</span>}
    </>
  );
  if (props.href !== undefined) {
    return (
      <Link
        aria-current={selected ? "true" : undefined}
        {...props}
        className={cn(classes, selected ? SELECTED : UNSELECTED)}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={cn(
        classes,
        props.disabled
          ? "cursor-not-allowed border-disabled bg-disabled text-disabled-ink"
          : cn("cursor-pointer", selected ? SELECTED : UNSELECTED),
      )}
    >
      {content}
    </button>
  );
}

interface ChipRadioGroupProps {
  legend: string;
  name: string;
  options: readonly { value: string; soldOut?: boolean }[];
  value: string | undefined;
  onChange: (value: string) => void;
}

/**
 * Choice of exactly one value, e.g. chain length. Native radios keep arrow-key control. A sold
 * out value is crossed out, but it can be selected so that the page explains why.
 */
export function ChipRadioGroup({ legend, name, options, value, onChange }: ChipRadioGroupProps) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-small font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map(({ value: option, soldOut = false }) => (
          <label
            key={option}
            className={cn(
              BASE,
              SIZES.md,
              "relative cursor-pointer border-ink bg-paper has-checked:bg-ink has-checked:text-paper",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="absolute inset-0 cursor-pointer appearance-none rounded-pill outline-none"
            />
            <span className={soldOut ? "line-through" : undefined}>{option}</span>
            {soldOut && <span className="sr-only">, vyprodáno</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
