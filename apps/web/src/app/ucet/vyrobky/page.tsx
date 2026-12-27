import { formatPrice } from "@marketplace/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { TextLink } from "@/components/auth/text-link";
import { Pagination } from "@/components/catalog/pagination";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { joinDetails } from "@/lib/join-details";
import { ACCOUNT, NEW_PRODUCT, OWN_PRODUCTS, ownProductPath } from "@/lib/navigation";
import { parsePage } from "@/lib/page-number";
import {
  PRODUCTS_PER_PAGE,
  countOwnProducts,
  getOwnProducts,
  requireApprovedSeller,
} from "@/lib/product/data";

export const metadata: Metadata = { title: "Moje výrobky" };

export default async function OwnProductsPage({ searchParams }: PageProps<"/ucet/vyrobky">) {
  const sellerId = await requireApprovedSeller(OWN_PRODUCTS);
  const pageCount = Math.ceil((await countOwnProducts(sellerId)) / PRODUCTS_PER_PAGE);
  const page = parsePage((await searchParams).strana, pageCount);
  const products = await getOwnProducts(sellerId, page);

  return (
    <div className="page-container py-10 lg:py-16">
      <p>
        <TextLink href={ACCOUNT}>Zpět na můj účet</TextLink>
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <h1 className="font-heading text-section font-medium">Moje výrobky</h1>
        <Button href={NEW_PRODUCT}>Přidat výrobek</Button>
      </div>
      {products.length === 0 ? (
        <p className="mt-10 text-ink-2">Zatím tu nemáte žádný výrobek.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {products.map((product, index) => (
            <li key={product.id}>
              <Link
                href={ownProductPath(product.id)}
                className="group flex items-center gap-5 py-4"
              >
                <Image
                  path={product.image}
                  alt=""
                  tone={index}
                  sizes="80px"
                  className="aspect-square w-20 shrink-0 rounded-thumb"
                />
                <span className="flex min-w-0 grow flex-col gap-x-8 gap-y-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="min-w-0">
                    <span className="block font-heading text-card-title font-medium break-words underline-offset-4 card-hover:underline">
                      {product.title}
                    </span>
                    <span className="block text-ink-2">
                      {joinDetails(
                        product.priceCzk === null ? "Bez ceny" : formatPrice(product.priceCzk),
                        product.stock > 0 ? `Skladem ${product.stock} ks` : "Vyprodáno",
                      )}
                    </span>
                  </span>
                  <span className="shrink-0 text-small text-muted">
                    {product.isPublished ? "Zveřejněný" : "Koncept"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10">
        <Pagination
          page={page}
          pageCount={pageCount}
          getHref={(target) => (target > 1 ? `${OWN_PRODUCTS}?strana=${target}` : OWN_PRODUCTS)}
        />
      </div>
    </div>
  );
}
