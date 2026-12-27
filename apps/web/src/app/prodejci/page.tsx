import type { Metadata } from "next";
import { Pagination } from "@/components/catalog/pagination";
import { SellerCard } from "@/components/home/seller-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { BlackBlock } from "@/components/ui/black-block";
import { getListedSellers } from "@/lib/catalog/data";
import { SELLERS, sellersPath } from "@/lib/navigation";
import { parsePage } from "@/lib/page-number";

const PER_PAGE = 24;
const LEAD = "Seznamte se s lidmi, kteří naše výrobky tvoří, a prohlédněte si jejich práci.";

export const metadata: Metadata = { title: "Prodejci", description: LEAD };

export default async function SellersPage({ searchParams }: PageProps<typeof SELLERS>) {
  const [params, sellers] = await Promise.all([searchParams, getListedSellers()]);
  const pageCount = Math.ceil(sellers.length / PER_PAGE);
  const page = parsePage(params.strana, pageCount);
  const start = (page - 1) * PER_PAGE;
  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: "Prodejci" }]} />
      </div>
      <div className="mx-auto w-full max-w-page px-block-edge">
        <BlackBlock aria-labelledby="prodejci">
          <h1 id="prodejci" className="font-heading text-page-title font-medium">
            Prodejci
          </h1>
          <p className="mt-2 max-w-160 text-on-dark-muted lg:text-lead">
            {sellers.length > 0 ? LEAD : "Zatím tu nikdo není. První prodejce právě připravujeme."}
          </p>
          <ul className="mt-6 grid gap-4 empty:hidden sm:grid-cols-2 lg:mt-9 lg:grid-cols-3 lg:gap-6">
            {sellers.slice(start, start + PER_PAGE).map((seller, index) => (
              <li key={seller.slug} className="min-w-0">
                <SellerCard seller={seller} tone={index} heading="h2" />
              </li>
            ))}
          </ul>
        </BlackBlock>
      </div>
      <div className="page-container mt-10 empty:hidden">
        <Pagination page={page} pageCount={pageCount} getHref={sellersPath} />
      </div>
    </>
  );
}
