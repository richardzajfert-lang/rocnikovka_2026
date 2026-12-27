import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { FieldMessage } from "./field-message";
import { Icon } from "./icon";

interface SelectProps extends ComponentProps<"select"> {
  label: string;
  hint?: string;
  error?: string;
}

/** Native choice of one option, so that phones show their own picker. Looks like `Input`. */
export function Select({ label, hint, error, id, className, children, ...props }: SelectProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;
  const message = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block text-small font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          {...props}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "min-h-10.5 w-full cursor-pointer appearance-none rounded-pill border-ink bg-paper pr-12 pl-4 text-ink",
            "disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-ink",
            error ? "border-2" : "border focus-visible:-outline-offset-2",
          )}
        >
          {children}
        </select>
        <Icon
          name="chevron-down"
          size={18}
          className="pointer-events-none absolute inset-y-0 right-4.5 my-auto"
        />
      </div>
      {message && (
        <FieldMessage id={messageId} error={error !== undefined}>
          {message}
        </FieldMessage>
      )}
    </div>
  );
}
