import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldMessage } from "./field-message";
import { Icon } from "./icon";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  /** Short text, or a sentence with links (e.g. a consent). */
  label: ReactNode;
  /** Number of matching products shown on the right. */
  count?: number;
  error?: string;
}

export function Checkbox({ label, count, error, className, ...props }: CheckboxProps) {
  const errorId = useId();
  const isSentence = typeof label !== "string";
  // The wrapper stays the same with and without an error, otherwise the box would lose its state.
  return (
    <div>
      <label
        className={cn(
          "flex min-h-8.5 cursor-pointer gap-2.5",
          isSentence ? "items-start" : "items-center has-checked:font-semibold",
          "has-disabled:cursor-not-allowed has-disabled:text-disabled-ink",
          className,
        )}
      >
        <span className={cn("relative flex size-4.5 shrink-0", isSentence && "mt-0.75")}>
          <input
            type="checkbox"
            {...props}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "peer size-full cursor-[inherit] appearance-none rounded-checkbox border-ink bg-paper checked:bg-ink disabled:border-disabled disabled:bg-disabled",
              error ? "border-2" : "border",
            )}
          />
          <Icon
            name="check"
            size={14}
            className="pointer-events-none absolute inset-0 m-auto hidden text-paper peer-checked:block peer-disabled:text-disabled-ink"
          />
        </span>
        <span className="grow">{label}</span>
        {count !== undefined && <span className="text-caption text-muted">{count}</span>}
      </label>
      {error && (
        <FieldMessage id={errorId} error>
          {error}
        </FieldMessage>
      )}
    </div>
  );
}
