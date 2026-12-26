import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PriceRange } from "@/components/ui/price-range";
import type { FilterOptions, Option } from "@/lib/catalog/filter-options";
import {
  EMPTY_FILTERS,
  countActiveFilters,
  countFacets,
  toggle,
  type CatalogFilters,
  type UpdateFilters,
} from "@/lib/catalog/filters";

interface FilterPanelProps {
  options: FilterOptions;
  filters: CatalogFilters;
  onChange: UpdateFilters;
}

/** Filters next to the listing on wide screens; every change applies immediately. */
export function FilterPanel({ options, filters, onChange }: FilterPanelProps) {
  const counts = countFacets(options.products, filters);
  return (
    <div>
      <h2 className="mb-4 text-lead font-bold">Filtry</h2>
      <Accordion>
        <AccordionItem title="Cena" defaultOpen>
          <PriceRange
            bounds={options.priceBounds}
            value={filters.price}
            onCommit={(price) => onChange((current) => ({ ...current, price }))}
          />
        </AccordionItem>
        <AccordionItem title="Materiál" defaultOpen>
          <CheckboxList
            label="Materiál"
            options={options.materials}
            selected={filters.materials}
            counts={counts.materials}
            onToggle={(value) =>
              onChange((current) => ({ ...current, materials: toggle(current.materials, value) }))
            }
          />
        </AccordionItem>
        <AccordionItem title="Prodejce" defaultOpen>
          <CheckboxList
            label="Prodejce"
            options={options.sellers}
            selected={filters.sellers}
            counts={counts.sellers}
            onToggle={(value) =>
              onChange((current) => ({ ...current, sellers: toggle(current.sellers, value) }))
            }
          />
        </AccordionItem>
      </Accordion>
      <Button
        variant="secondary"
        disabled={countActiveFilters(filters) === 0}
        onClick={() => onChange(() => EMPTY_FILTERS)}
        className="mt-5 w-full"
      >
        Zrušit filtry
      </Button>
    </div>
  );
}

interface CheckboxListProps<T extends string> {
  label: string;
  options: readonly Option<T>[];
  selected: readonly T[];
  counts: ReadonlyMap<T, number>;
  onToggle: (value: T) => void;
}

function CheckboxList<T extends string>({
  label,
  options,
  selected,
  counts,
  onToggle,
}: CheckboxListProps<T>) {
  return (
    <ul aria-label={label}>
      {options.map(({ value, label: optionLabel }) => {
        const count = counts.get(value) ?? 0;
        const checked = selected.includes(value);
        return (
          <li key={value}>
            <Checkbox
              label={optionLabel}
              count={count}
              checked={checked}
              disabled={count === 0 && !checked}
              onChange={() => onToggle(value)}
            />
          </li>
        );
      })}
    </ul>
  );
}
