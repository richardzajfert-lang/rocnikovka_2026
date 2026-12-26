import { cn } from "@/lib/cn";

const SIZES = { header: "text-logo", footer: "text-logo-footer" } as const;

/** Text logo in the current text color. */
export function Logo({ size = "header" }: { size?: keyof typeof SIZES }) {
  return (
    <span className={cn("font-logo font-semibold tracking-[-0.01em]", SIZES[size])}>ByHand</span>
  );
}
