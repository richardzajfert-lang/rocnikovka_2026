import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "border-ink bg-ink text-paper hovered:bg-paper hovered:text-ink",
  secondary: "border-ink bg-paper text-ink hovered:bg-ink hovered:text-paper",
  /** White button for black blocks. */
  "on-dark": "border-paper bg-paper text-ink hovered:bg-ink hovered:text-paper",
  "on-dark-outline": "border-paper bg-ink text-paper hovered:bg-paper hovered:text-ink",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

type ButtonProps = { variant?: ButtonVariant } & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href">)
  | ({ href?: undefined } & ComponentProps<"button">)
);

/** Renders a link when `href` is set, otherwise a button. */
export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  const classes = cn(
    "inline-flex min-h-13 items-center justify-center gap-2 rounded-pill border-[1.5px] px-8 py-2 text-center type-button transition-colors",
    className,
  );
  if (props.href !== undefined) {
    return <Link {...props} className={cn(classes, VARIANTS[variant])} />;
  }
  return (
    <button
      type="button"
      {...props}
      className={cn(
        classes,
        props.disabled
          ? "cursor-not-allowed border-disabled bg-disabled text-disabled-ink"
          : cn("cursor-pointer", VARIANTS[variant]),
      )}
    />
  );
}
