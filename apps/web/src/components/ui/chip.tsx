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
  options: readonly string[];
  defaultValue?: string;
}

/** Choice of exactly one value, e.g. chain length. Native radios keep arrow-key control. */
export function ChipRadioGroup({ legend, name, options, defaultValue }: ChipRadioGroupProps) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-small font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => (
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
              defaultChecked={option === defaultValue}
              className="absolute inset-0 cursor-pointer appearance-none rounded-pill outline-none"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
