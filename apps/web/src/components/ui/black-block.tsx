import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Rounded black section. The parent decides its distance from the page edge. */
export function BlackBlock({ className, ...props }: ComponentProps<"section">) {
  return <section {...props} className={cn("on-dark rounded-block p-block-pad", className)} />;
}
