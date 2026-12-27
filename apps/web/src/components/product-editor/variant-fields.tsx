"use client";

import { MAX_VARIANTS } from "@marketplace/shared";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldMessage } from "@/components/ui/field-message";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";

interface Row {
  key: number;
  value: string;
  stock: string;
}

interface VariantFieldsProps {
  optionName: string | null;
  variants: readonly { value: string | null; stock: number }[];
  /** Messages by the name of the field, e.g. `variants.0.value`. */
  errors: Partial<Record<string, string>>;
  /** A row was added or removed, which the form does not notice itself. */
  onChange: () => void;
}

/** Stock of the product, or of each value the customer can choose. */
export function VariantFields({ optionName, variants, errors, onChange }: VariantFieldsProps) {
  const [hasOption, setHasOption] = useState(optionName !== null);
  // Kept here, so that switching the option off and on does not lose anything.
  const [name, setName] = useState(optionName ?? "");
  const [stock, setStock] = useState(String(variants.find((v) => v.value === null)?.stock ?? 1));
  const [rows, setRows] = useState<Row[]>(() => {
    const values = variants.filter((variant) => variant.value !== null);
    if (values.length === 0) return [{ key: 0, value: "", stock: "1" }];
    return values.map((v, key) => ({ key, value: v.value ?? "", stock: String(v.stock) }));
  });
  const nextKey = useRef(rows.length);
  const [addedKey, setAddedKey] = useState<number | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  function update(key: number, change: Partial<Row>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  function add() {
    const key = nextKey.current++;
    setRows((current) => [...current, { key, value: "", stock: "1" }]);
    setAddedKey(key);
    onChange();
  }

  function remove(key: number) {
    setRows((current) => current.filter((row) => row.key !== key));
    // The pressed button disappears with its row.
    addButton.current?.focus();
    onChange();
  }

  return (
    <div className="space-y-5">
      <Checkbox
        name="hasOption"
        label="Zákazník si vybírá, například velikost"
        checked={hasOption}
        onChange={(event) => setHasOption(event.target.checked)}
      />
      {hasOption ? (
        <>
          <Input
            label="Co si zákazník vybírá"
            name="optionName"
            hint="Například Velikost nebo Délka řetízku"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={errors.optionName}
          />
          <ul className="space-y-4">
            {rows.map((row, index) => (
              <li key={row.key} className="grid grid-cols-[1fr_6rem_auto] gap-3">
                <Input
                  label="Hodnota"
                  name="variantValue"
                  required
                  autoFocus={row.key === addedKey}
                  value={row.value}
                  onChange={(event) => update(row.key, { value: event.target.value })}
                  error={errors[`variants.${index}.value`]}
                />
                <Input
                  label="Kusů"
                  name="variantStock"
                  inputMode="numeric"
                  required
                  value={row.stock}
                  onChange={(event) => update(row.key, { stock: event.target.value })}
                  error={errors[`variants.${index}.stock`]}
                />
                <button
                  type="button"
                  aria-label={`Odebrat hodnotu ${row.value || index + 1}`}
                  disabled={rows.length === 1}
                  onClick={() => remove(row.key)}
                  // Aligned with the fields, which have a label above.
                  className="mt-6.75 flex size-10.5 cursor-pointer items-center justify-center rounded-pill border border-line transition-colors disabled:cursor-not-allowed disabled:text-disabled-ink hovered:border-ink"
                >
                  <Icon name="close" size={18} />
                </button>
              </li>
            ))}
          </ul>
          {errors.variants && (
            <FieldMessage id="variants-error" error>
              {errors.variants}
            </FieldMessage>
          )}
          <Button
            ref={addButton}
            variant="secondary"
            disabled={rows.length >= MAX_VARIANTS}
            onClick={add}
          >
            Přidat hodnotu
          </Button>
        </>
      ) : (
        <Input
          label="Počet kusů skladem"
          name="stock"
          inputMode="numeric"
          required
          className="max-w-50"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          error={errors.stock}
        />
      )}
    </div>
  );
}
