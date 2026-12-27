import { formatProductCount } from "@marketplace/shared";
import type { Metadata } from "next";
import { ProductListing } from "@/components/catalog/product-listing";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { getCategories, searchProducts } from "@/lib/catalog/data";
import { parseListing } from "@/lib/catalog/listing";
import { ALL_PRODUCTS } from "@/lib/navigation";

const TITLE = "Všechny výrobky";
const LEAD = "Celá nabídka ručně vyráběných výrobků od českých tvůrců.";

export const metadata: Metadata = { title: TITLE, description: LEAD };

export default async function AllProductsPage({ searchParams }: PageProps<typeof ALL_PRODUCTS>) {
  const state = parseListing(await searchParams, { search: false });
  const [categories, result] = await Promise.all([getCategories(), searchProducts(state)]);
  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: TITLE }]} />
      </div>
      <div className="page-container">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h1 className="font-heading text-section font-medium">{TITLE}</h1>
          <p className="text-small text-muted">{formatProductCount(result.total)}</p>
        </div>
        <p className="mt-2 mb-6 text-ink-2">{LEAD}</p>
        <h2 className="sr-only">Výrobky</h2>
        <ProductListing path={ALL_PRODUCTS} state={state} result={result} categories={categories} />
      </div>
    </>
  );
}
