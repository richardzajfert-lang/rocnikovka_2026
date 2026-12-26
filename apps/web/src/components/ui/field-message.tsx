import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface FieldMessageProps {
  /** Referenced by `aria-describedby` of the field. */
  id: string;
  error?: boolean;
  children: ReactNode;
}

/** Hint or error below a form field. Errors are bold with "×", the design has no red. */
export function FieldMessage({ id, error = false, children }: FieldMessageProps) {
  return (
    <p id={id} className={cn("mt-1.5 text-small", error ? "font-semibold" : "text-muted")}>
      {error && <span aria-hidden="true">× </span>}
      {children}
    </p>
  );
}
