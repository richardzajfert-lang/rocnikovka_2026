import type { Category } from "@marketplace/shared";
import { Chip } from "@/components/ui/chip";
import type { ProductPage } from "@/lib/catalog/data";
import { SORT_LABELS } from "@/lib/catalog/filters";
import { SEARCH_SORT_LABELS, listingPath, type ListingState } from "@/lib/catalog/listing";
import { ListingSortSelect } from "./listing-sort-select";
import { Pagination } from "./pagination";
import { ProductGrid } from "./product-grid";

interface ProductListingProps {
  /** Address of the page without parameters. */
  path: string;
  state: ListingState;
  result: ProductPage;
  categories: readonly Category[];
}

/** Products chosen, sorted and paged by the database, with a choice of the category. */
export function ProductListing({ path, state, result, categories }: ProductListingProps) {
  const { products, page, pageCount } = result;
  const offered = categories.filter(
    ({ slug }) => slug === state.category || result.categories.includes(slug),
  );
  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-4 lg:mb-9">
        {(offered.length > 1 || state.category !== null) && (
          <ul aria-label="Kategorie" className="flex flex-wrap gap-2.5">
            {offered.map(({ slug, name }) => {
              const selected = slug === state.category;
              // The link of the selected category cancels the choice.
              const target = { ...state, category: selected ? null : slug, page: 1 };
              return (
                <li key={slug}>
                  <Chip href={listingPath(path, target)} selected={selected} scroll={false}>
                    {name}
                  </Chip>
                </li>
              );
            })}
          </ul>
        )}
        {products.length > 1 && (
          <div className="ml-auto">
            <ListingSortSelect
              path={path}
              state={state}
              labels={state.query === null ? SORT_LABELS : SEARCH_SORT_LABELS}
            />
          </div>
        )}
      </div>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <p className="text-ink-2">
          {state.category
            ? "V této kategorii nic není. Zkuste výběr kategorie zrušit."
            : "Zatím tu nic není. První výrobky právě připravujeme."}
        </p>
      )}
      <div className="mt-10 empty:hidden">
        <Pagination
          page={page}
          pageCount={pageCount}
          getHref={(target) => listingPath(path, { ...state, page: target })}
        />
      </div>
    </>
  );
}
