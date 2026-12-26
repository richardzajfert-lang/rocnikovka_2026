import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { FieldMessage } from "./field-message";

interface TextareaProps extends ComponentProps<"textarea"> {
  label: string;
  hint?: string;
  error?: string;
}

/** Text field with more lines, otherwise the same as `Input`. */
export function Textarea({ label, hint, error, id, className, ...props }: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;
  const message = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block text-small font-semibold">
        {label}
      </label>
      <textarea
        rows={5}
        {...props}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          "block w-full rounded-textarea border-ink bg-paper px-4 py-2.5 text-ink placeholder:text-muted",
          "disabled:cursor-not-allowed disabled:border-disabled disabled:bg-disabled disabled:text-disabled-ink",
          error ? "border-2" : "border focus-visible:-outline-offset-2",
        )}
      />
      {message && (
        <FieldMessage id={messageId} error={error !== undefined}>
          {message}
        </FieldMessage>
      )}
    </div>
  );
}
