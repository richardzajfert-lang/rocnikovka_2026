import { cn } from "@/lib/cn";

/** Text logo in the current text color. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-logo text-logo font-semibold tracking-[-0.01em]", className)}>
      ByHand
    </span>
  );
}
