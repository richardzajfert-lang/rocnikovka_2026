import { formatProductCount } from "@marketplace/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagination } from "@/components/catalog/pagination";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SellerBlock } from "@/components/product/seller-block";
import { SellerStory } from "@/components/product/seller-story";
import { getProductsBySeller, getSeller } from "@/lib/catalog/data";
import { joinDetails } from "@/lib/join-details";
import { SELLERS, sellerPath } from "@/lib/navigation";
import { parsePage } from "@/lib/page-number";

const PER_PAGE = 24;

export async function generateMetadata({
  params,
}: PageProps<"/prodejce/[slug]">): Promise<Metadata> {
  const seller = await getSeller((await params).slug);
  if (!seller) return {};
  return {
    title: seller.name,
    description: seller.description || joinDetails(seller.craft, seller.city) || undefined,
  };
}

export default async function SellerPage({ params, searchParams }: PageProps<"/prodejce/[slug]">) {
  const seller = await getSeller((await params).slug);
  if (!seller) notFound();
  const pageCount = Math.ceil(seller.productCount / PER_PAGE);
  const page = parsePage((await searchParams).strana, pageCount);
  const products = await getProductsBySeller(seller.slug, (page - 1) * PER_PAGE, PER_PAGE);

  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: "Prodejci", href: SELLERS }, { label: seller.name }]} />
      </div>
      <div className="mx-auto w-full max-w-page px-block-edge lg:px-gutter">
        <SellerBlock seller={seller} isProfile />
      </div>
      <SellerStory seller={seller} className="page-container mt-8 lg:mt-12" />
      <section
        id="vyrobky"
        aria-labelledby="vyrobky-nadpis"
        className="page-container mt-12 scroll-mt-6 lg:mt-15"
      >
        <div className="mb-5 flex items-baseline justify-between gap-6 lg:mb-9">
          <h2 id="vyrobky-nadpis" className="font-heading text-section font-medium">
            Výrobky
          </h2>
          {products.length > 0 && (
            <p className="text-small whitespace-nowrap text-muted">
              {formatProductCount(seller.productCount)}
            </p>
          )}
        </div>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="text-ink-2">Tento prodejce své výrobky teprve připravuje.</p>
        )}
        <div className="mt-10 empty:hidden">
          <Pagination
            page={page}
            pageCount={pageCount}
            getHref={(target) => `${sellerPath(seller.slug, target)}#vyrobky`}
          />
        </div>
      </section>
    </>
  );
}
