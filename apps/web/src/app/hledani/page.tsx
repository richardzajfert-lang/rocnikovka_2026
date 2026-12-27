import { formatProductCount } from "@marketplace/shared";
import type { Metadata } from "next";
import { FoundSeller } from "@/components/catalog/found-seller";
import { ProductListing } from "@/components/catalog/product-listing";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Chip } from "@/components/ui/chip";
import { getCategories, searchProducts, searchSellers } from "@/lib/catalog/data";
import { parseListing } from "@/lib/catalog/listing";
import { ALL_PRODUCTS, SEARCH, getCategoryLinks } from "@/lib/navigation";

export async function generateMetadata({
  searchParams,
}: PageProps<typeof SEARCH>): Promise<Metadata> {
  const { query } = parseListing(await searchParams, { search: true });
  return { title: query ? `Hledání: ${query}` : "Hledání", robots: { index: false } };
}

export default async function SearchPage({ searchParams }: PageProps<typeof SEARCH>) {
  const state = parseListing(await searchParams, { search: true });
  const query = state.query ?? "";
  const [categories, result, sellers] = await Promise.all([
    getCategories(),
    query ? searchProducts(state) : null,
    query ? searchSellers(query) : [],
  ]);
  // A category without results still belongs to a search that found something.
  const hasProducts = result !== null && result.categories.length > 0;
  const nothing = !hasProducts && sellers.length === 0;

  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: "Hledání" }]} />
      </div>
      <div className="page-container">
        <h1 className="font-heading text-section font-medium break-words">
          {query ? <>Výsledky pro „{query}“</> : "Co hledáte?"}
        </h1>
        {!query && (
          <p className="mt-2 text-ink-2">
            Napište do pole nahoře název výrobku, materiál nebo jméno prodejce.
          </p>
        )}
        {query && nothing && (
          <p className="mt-2 text-ink-2">
            Nic jsme nenašli. Zkuste méně slov nebo jiný výraz, nebo si vyberte kategorii.
          </p>
        )}
        {nothing && (
          <ul aria-label="Nabídka" className="mt-6 flex flex-wrap gap-2.5">
            {[
              { label: "Všechny výrobky", href: ALL_PRODUCTS },
              ...getCategoryLinks(categories),
            ].map(({ label, href }) => (
              <li key={href}>
                <Chip href={href}>{label}</Chip>
              </li>
            ))}
          </ul>
        )}
        {sellers.length > 0 && result?.page === 1 && (
          <section aria-labelledby="prodejci" className="mt-6 lg:mt-9">
            <h2 id="prodejci" className="mb-4 font-heading text-subtitle font-medium">
              Prodejci
            </h2>
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {sellers.map((seller) => (
                <li key={seller.slug} className="min-w-0">
                  <FoundSeller seller={seller} />
                </li>
              ))}
            </ul>
          </section>
        )}
        {hasProducts && (
          <section aria-labelledby="vyrobky" className="mt-8 lg:mt-12">
            <div className="mb-4 flex items-baseline justify-between gap-6">
              <h2 id="vyrobky" className="font-heading text-subtitle font-medium">
                Výrobky
              </h2>
              <p className="text-small whitespace-nowrap text-muted">
                {formatProductCount(result.total)}
              </p>
            </div>
            <ProductListing path={SEARCH} state={state} result={result} categories={categories} />
          </section>
        )}
      </div>
    </>
  );
}
