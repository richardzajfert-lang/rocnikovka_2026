import { formatPriceRange } from "@marketplace/shared";
import { Chip } from "@/components/ui/chip";
import type { FilterOptions, Option } from "@/lib/catalog/filter-options";
import { EMPTY_FILTERS, type CatalogFilters, type UpdateFilters } from "@/lib/catalog/filters";

interface ActiveFiltersProps {
  options: FilterOptions;
  filters: CatalogFilters;
  onChange: UpdateFilters;
}

/** Selected filters as chips; a click removes the filter. */
export function ActiveFilters({ options, filters, onChange }: ActiveFiltersProps) {
  const label = (list: readonly Option[], value: string) =>
    list.find((option) => option.value === value)?.label ?? value;
  const price = formatPriceRange(filters.price);
  const chips: { label: string; remove: (current: CatalogFilters) => CatalogFilters }[] = [];
  if (filters.subcategory !== null) {
    chips.push({
      label: label(options.subcategories, filters.subcategory),
      remove: (current) => ({ ...current, subcategory: null }),
    });
  }
  for (const value of filters.materials) {
    chips.push({
      label: label(options.materials, value),
      remove: (current) => ({
        ...current,
        materials: current.materials.filter((item) => item !== value),
      }),
    });
  }
  for (const value of filters.sellers) {
    chips.push({
      label: label(options.sellers, value),
      remove: (current) => ({
        ...current,
        sellers: current.sellers.filter((item) => item !== value),
      }),
    });
  }
  if (price) {
    chips.push({
      label: price,
      remove: (current) => ({ ...current, price: EMPTY_FILTERS.price }),
    });
  }
  if (chips.length === 0) return null;
  return (
    <ul aria-label="Aktivní filtry" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Chip
            selected
            size="sm"
            aria-pressed={undefined}
            aria-label={`Zrušit filtr ${chip.label}`}
            onClick={() => onChange(chip.remove)}
          >
            {chip.label}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
