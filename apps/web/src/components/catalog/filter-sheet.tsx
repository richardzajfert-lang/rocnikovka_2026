"use client";

import { formatProductCount } from "@marketplace/shared";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { PriceRange } from "@/components/ui/price-range";
import type { FilterOptions } from "@/lib/catalog/filter-options";
import {
  EMPTY_FILTERS,
  countActiveFilters,
  filterProducts,
  toggle,
  type CatalogFilters,
} from "@/lib/catalog/filters";
import { cn } from "@/lib/cn";

interface FilterSheetProps {
  options: FilterOptions;
  filters: CatalogFilters;
  onApply: (filters: CatalogFilters) => void;
  className?: string;
}

/** "Filtry" button and the bottom sheet it opens on small screens. */
export function FilterSheet({ options, filters, onApply, className }: FilterSheetProps) {
  const [open, setOpen] = useState(false);
  const active = countActiveFilters(filters);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cn(
          "on-dark inline-flex min-h-11.5 cursor-pointer items-center justify-center gap-3 rounded-pill font-semibold focus-visible:outline-ink hovered:bg-ink-2",
          className,
        )}
      >
        <Icon name="filter" size={18} />
        {active > 0 ? `Filtry (${active})` : "Filtry"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        label="Filtry"
        className="mx-auto mt-auto mb-0 w-full max-w-160 rounded-t-panel"
      >
        {/* Mounted only while open, so each opening starts from the applied filters. */}
        {open && (
          <SheetContent
            options={options}
            initialFilters={filters}
            onCancel={() => setOpen(false)}
            onApply={(next) => {
              setOpen(false);
              onApply(next);
            }}
          />
        )}
      </Modal>
    </>
  );
}

interface SheetContentProps {
  options: FilterOptions;
  initialFilters: CatalogFilters;
  onCancel: () => void;
  onApply: (filters: CatalogFilters) => void;
}

function SheetContent({ options, initialFilters, onCancel, onApply }: SheetContentProps) {
  const [draft, setDraft] = useState(initialFilters);
  const count = filterProducts(options.products, draft).length;
  return (
    <div className="flex max-h-[90dvh] flex-col">
      <div aria-hidden="true" className="mx-auto mt-3 h-1 w-11 shrink-0 rounded-pill bg-line" />
      <div className="overflow-y-auto px-5 pt-6 pb-1">
        <div className="flex items-end justify-between">
          <h2 className="font-heading text-section font-medium">Filtry</h2>
          <button
            type="button"
            onClick={() => setDraft(EMPTY_FILTERS)}
            className="cursor-pointer border-b border-ink pb-0.5 hovered:border-transparent"
          >
            Zrušit vše
          </button>
        </div>
        <Group title="Cena">
          <PriceRange
            bounds={options.priceBounds}
            value={draft.price}
            onCommit={(price) => setDraft({ ...draft, price })}
          />
        </Group>
        {options.subcategories.length > 0 && (
          <Group title="Druh">
            <ChipList>
              {options.subcategories.map(({ value, label }) => (
                <Chip
                  key={value}
                  selected={draft.subcategory === value}
                  onClick={() =>
                    setDraft({ ...draft, subcategory: draft.subcategory === value ? null : value })
                  }
                >
                  {label}
                </Chip>
              ))}
            </ChipList>
          </Group>
        )}
        <Group title="Materiál">
          <ChipList>
            {options.materials.map(({ value, label }) => (
              <Chip
                key={value}
                selected={draft.materials.includes(value)}
                onClick={() => setDraft({ ...draft, materials: toggle(draft.materials, value) })}
              >
                {label}
              </Chip>
            ))}
          </ChipList>
        </Group>
        <Group title="Prodejce">
          <ChipList>
            {options.sellers.map(({ value, label }) => (
              <Chip
                key={value}
                selected={draft.sellers.includes(value)}
                onClick={() => setDraft({ ...draft, sellers: toggle(draft.sellers, value) })}
              >
                {label}
              </Chip>
            ))}
          </ChipList>
        </Group>
      </div>
      <div className="flex gap-2.5 px-5 pt-4 pb-6">
        <Button variant="secondary" onClick={onCancel} className="max-[23rem]:hidden">
          Zrušit
        </Button>
        <Button
          disabled={count === 0}
          onClick={() => onApply(draft)}
          className="grow whitespace-nowrap max-sm:px-4"
        >
          <span aria-live="polite">Zobrazit {formatProductCount(count)}</span>
        </Button>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2.5 font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

function ChipList({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}
