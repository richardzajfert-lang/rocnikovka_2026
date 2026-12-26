"use client";

import { formatProductCount, type Category, type Product } from "@marketplace/shared";
import { Suspense, useRef } from "react";
import { Button } from "@/components/ui/button";
import { SortSelect } from "@/components/ui/sort-select";
import { getFilterOptions, type FilterOptions } from "@/lib/catalog/filter-options";
import {
  DEFAULT_SORT,
  EMPTY_FILTERS,
  PAGE_SIZE,
  filterProducts,
  paginate,
  sortProducts,
  type CatalogState,
  type UpdateFilters,
} from "@/lib/catalog/filters";
import { toQueryString } from "@/lib/catalog/search-params";
import { useCatalogState, type UpdateCatalogState } from "@/lib/catalog/use-catalog-state";
import { ActiveFilters } from "./active-filters";
import { CategoryIntro } from "./category-intro";
import { CustomOrderBanner } from "./custom-order-banner";
import { FilterPanel } from "./filter-panel";
import { FilterSheet } from "./filter-sheet";
import { Pagination } from "./pagination";
import { ProductGrid, type CardContext } from "./product-grid";

interface CategoryCatalogProps {
  category: Category;
  products: readonly Product[];
  cardContext: CardContext;
}

interface CatalogViewProps extends CategoryCatalogProps {
  options: FilterOptions;
  state: CatalogState;
  onUpdate: UpdateCatalogState;
}

const DEFAULT_STATE: CatalogState = { filters: EMPTY_FILTERS, sort: DEFAULT_SORT, page: 1 };

/**
 * Category page driven by the URL. The prerendered HTML contains the unfiltered listing; the
 * browser applies the URL parameters after loading.
 */
export function CategoryCatalog(props: CategoryCatalogProps) {
  const options = getFilterOptions(
    props.products,
    props.category.subcategories,
    props.cardContext.sellerNames,
  );
  return (
    <Suspense
      fallback={
        <CatalogView {...props} options={options} state={DEFAULT_STATE} onUpdate={() => {}} />
      }
    >
      <CatalogFromUrl {...props} options={options} />
    </Suspense>
  );
}

function CatalogFromUrl(props: Omit<CatalogViewProps, "state" | "onUpdate">) {
  const [state, update] = useCatalogState({
    subcategories: props.options.subcategories.map(({ value }) => value),
    sellers: props.options.sellers.map(({ value }) => value),
  });
  return <CatalogView {...props} state={state} onUpdate={update} />;
}

function CatalogView({
  category,
  products,
  cardContext,
  options,
  state,
  onUpdate,
}: CatalogViewProps) {
  const listingRef = useRef<HTMLDivElement>(null);
  const { filters, sort } = state;
  const matching = sortProducts(filterProducts(products, filters), sort);
  const { page, pageCount, total } = paginate(matching, state.page);

  const setFilters: UpdateFilters = (change) =>
    onUpdate((current) => ({ ...current, filters: change(current.filters), page: 1 }));
  const setSort = (next: CatalogState["sort"]) =>
    onUpdate((current) => ({ ...current, sort: next, page: 1 }));
  const setPage = (next: number) => onUpdate((current) => ({ ...current, page: next }));

  return (
    <>
      <div className="mx-auto w-full max-w-page px-block-edge lg:px-gutter">
        <CategoryIntro
          category={category}
          productCount={products.length}
          subcategory={filters.subcategory}
          onSubcategoryChange={(subcategory) =>
            setFilters((current) => ({ ...current, subcategory }))
          }
        />
      </div>
      <div className="page-container mt-4 lg:mt-9 lg:grid lg:grid-cols-[var(--spacing-filters)_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Filtry" className="max-lg:hidden">
          <FilterPanel options={options} filters={filters} onChange={setFilters} />
        </aside>
        <div
          ref={listingRef}
          tabIndex={-1}
          role="region"
          aria-label="Výrobky"
          className="scroll-mt-4 outline-none"
        >
          <h2 className="sr-only">Výrobky</h2>
          <div className="grid grid-cols-2 gap-2.5 lg:hidden">
            <FilterSheet
              options={options}
              filters={filters}
              onApply={(next) => setFilters(() => next)}
            />
            <SortSelect compact value={sort} onChange={setSort} className="min-h-11.5" />
          </div>
          <div className="mb-5 flex items-start justify-between gap-6 max-lg:mt-3.5">
            <div className="lg:pt-1">
              <ActiveFilters options={options} filters={filters} onChange={setFilters} />
            </div>
            <SortSelect value={sort} onChange={setSort} className="shrink-0 max-lg:hidden" />
          </div>
          <p role="status" className="sr-only">
            {formatProductCount(total)}
          </p>
          {total === 0 ? (
            <div className="flex flex-col items-center rounded-panel bg-surface px-5 py-16 text-center">
              <p className="font-heading text-subtitle font-medium">
                Těmto filtrům neodpovídá žádný výrobek
              </p>
              <p className="mt-2 text-ink-2">Zkuste některý z filtrů zrušit.</p>
              <Button onClick={() => setFilters(() => EMPTY_FILTERS)} className="mt-6">
                Zrušit filtry
              </Button>
            </div>
          ) : (
            <>
              <ProductGrid
                products={matching.slice(0, page * PAGE_SIZE)}
                columns={3}
                desktopStart={(page - 1) * PAGE_SIZE}
                banner={<CustomOrderBanner />}
                {...cardContext}
              />
              {page < pageCount && (
                <Button
                  variant="secondary"
                  onClick={() => setPage(page + 1)}
                  className="mt-6 w-full lg:hidden"
                >
                  Načíst další
                </Button>
              )}
              <div className="mt-11 max-lg:hidden">
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  getHref={(target) => toQueryString({ ...state, page: target }) || "?"}
                  onSelect={(target) => {
                    setPage(target);
                    listingRef.current?.scrollIntoView();
                    listingRef.current?.focus({ preventScroll: true });
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
