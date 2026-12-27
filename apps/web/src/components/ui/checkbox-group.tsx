import { useId } from "react";
import { Checkbox } from "./checkbox";
import { FieldMessage } from "./field-message";

interface CheckboxGroupProps {
  legend: string;
  name: string;
  options: readonly { value: string; label: string }[];
  defaultValue?: readonly string[];
  hint?: string;
  error?: string;
}

/** Choice of any number of values, e.g. materials. */
export function CheckboxGroup({
  legend,
  name,
  options,
  defaultValue = [],
  hint,
  error,
}: CheckboxGroupProps) {
  const messageId = useId();
  const message = error ?? hint;
  return (
    <fieldset
      // With an error the form moves the focus here, see useAuthForm.
      tabIndex={-1}
      data-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}
    >
      <legend className="mb-1.5 text-small font-semibold">{legend}</legend>
      <div className="grid grid-cols-2 gap-x-4">
        {options.map(({ value, label }) => (
          <Checkbox
            key={value}
            name={name}
            value={value}
            label={label}
            defaultChecked={defaultValue.includes(value)}
          />
        ))}
      </div>
      {message && (
        <FieldMessage id={messageId} error={error !== undefined}>
          {message}
        </FieldMessage>
      )}
    </fieldset>
  );
}
