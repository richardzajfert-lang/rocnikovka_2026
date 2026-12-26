import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FieldMessage } from "./field-message";
import { Icon, type IconName } from "./icon";

interface InputProps extends ComponentProps<"input"> {
  label: string;
  /** Keeps the label for screen readers only, e.g. in the search field. */
  hideLabel?: boolean;
  icon?: IconName;
  /** Control inside the right end of the field. */
  trailing?: ReactNode;
  hint?: string;
  error?: string;
}

/** Text field with a label above and an optional hint or error message below. */
export function Input({
  label,
  hideLabel = false,
  icon,
  trailing,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;
  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className={hideLabel ? "sr-only" : "mb-1.5 block text-small font-semibold"}
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            size={18}
            className="pointer-events-none absolute inset-y-0 left-5 my-auto"
          />
        )}
        <input
          {...props}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "min-h-10.5 w-full rounded-pill border-ink bg-paper text-ink placeholder:text-muted",
            "disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-ink",
            icon ? "pl-12" : "pl-4",
            trailing ? "pr-24" : "pr-4",
            // The focus ring covers the border; with an error it stays outside to be visible.
            error ? "border-2" : "border focus-visible:-outline-offset-2",
          )}
        />
        {trailing}
      </div>
      {message && (
        <FieldMessage id={messageId} error={error !== undefined}>
          {message}
        </FieldMessage>
      )}
    </div>
  );
}
