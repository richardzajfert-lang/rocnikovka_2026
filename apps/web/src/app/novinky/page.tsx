import type { Metadata } from "next";
import { Pagination } from "@/components/catalog/pagination";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { TextLink } from "@/components/auth/text-link";
import { getNewestProducts } from "@/lib/catalog/data";
import { paginate } from "@/lib/catalog/filters";
import { ALL_PRODUCTS, NEWS, newsPath } from "@/lib/navigation";
import { parsePage } from "@/lib/page-number";

const NEWS_COUNT = 48;
const PER_PAGE = 24;
const LEAD = "Výrobky, které naši tvůrci zveřejnili naposledy.";

export const metadata: Metadata = { title: "Novinky", description: LEAD };

export default async function NewsPage({ searchParams }: PageProps<typeof NEWS>) {
  const [params, products] = await Promise.all([searchParams, getNewestProducts(NEWS_COUNT)]);
  const requested = parsePage(params.strana, Math.ceil(products.length / PER_PAGE));
  const { items, page, pageCount } = paginate(products, requested, PER_PAGE);
  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: "Novinky" }]} />
      </div>
      <div className="page-container">
        <h1 className="font-heading text-section font-medium">Novinky</h1>
        <p className="mt-2 text-ink-2">
          {items.length > 0 ? LEAD : "Zatím tu nic není. První výrobky právě připravujeme."}
        </p>
        <h2 className="sr-only">Výrobky</h2>
        <div className="mt-6 lg:mt-9">
          <ProductGrid products={items} />
        </div>
        <div className="mt-10 empty:hidden">
          <Pagination page={page} pageCount={pageCount} getHref={newsPath} />
        </div>
        {items.length > 0 && page === pageCount && (
          <p className="mt-8 text-center">
            <TextLink href={ALL_PRODUCTS}>Zobrazit všechny výrobky</TextLink>
          </p>
        )}
      </div>
    </>
  );
}
