import { formatPrice } from "@marketplace/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavoriteLink } from "@/components/catalog/favorite-link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Gallery } from "@/components/product/gallery";
import { PurchaseOptions } from "@/components/product/purchase-options";
import { SellerBlock } from "@/components/product/seller-block";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Icon } from "@/components/ui/icon";
import { SectionHeader } from "@/components/ui/section-header";
import { getCategory, getProduct, getSeller, getSimilarProducts } from "@/lib/catalog/data";
import { joinDetails } from "@/lib/join-details";
import { categoryPath, sellerPath } from "@/lib/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.title, description: product.description || undefined } : {};
}

export default async function ProductPage({ params }: PageProps<"/produkt/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [seller, category, similar] = await Promise.all([
    getSeller(product.seller.slug),
    getCategory(product.categorySlug),
    getSimilarProducts(product),
  ]);
  if (!seller || !category) notFound();

  const { title } = product;
  const madeBy = joinDetails("Ručně vyrobeno", seller.city);

  return (
    <>
      <div className="page-container pt-5 pb-7 max-lg:hidden">
        <Breadcrumbs
          items={[{ label: category.name, href: categoryPath(category.slug) }, { label: title }]}
        />
      </div>

      <div className="mx-auto w-full max-w-page max-lg:pt-4 lg:grid lg:grid-cols-[minmax(0,1.26fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-gutter xl:gap-14">
        <div className="px-block-edge lg:px-0">
          <Gallery
            images={product.images}
            action={<FavoriteLink title={title} className="lg:hidden" />}
          />
        </div>
        <div className="px-gutter pt-5 lg:px-0 lg:pt-0">
          <p className="type-label text-muted">
            <Link
              href={sellerPath(seller.slug)}
              className="underline underline-offset-4 hovered:decoration-transparent"
            >
              {seller.name}
            </Link>{" "}
            · {category.name}
          </p>
          <h1 className="mt-2 font-heading text-product-title font-medium">{title}</h1>
          <p className="mt-2 text-price font-bold">{formatPrice(product.priceCzk)}</p>
          <PurchaseOptions
            key={product.slug}
            title={title}
            priceCzk={product.priceCzk}
            optionName={product.optionName}
            variants={product.variants}
          />
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-small text-ink-2 max-lg:flex-col">
            {[madeBy, "Odesíláme do 3 dnů"].map((text) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon name="check" size={16} />
                {text}
              </li>
            ))}
          </ul>
          <Accordion className="mt-7">
            {product.description && (
              <AccordionItem title="Popis" defaultOpen>
                <p className="text-ink-2">{product.description}</p>
              </AccordionItem>
            )}
            {product.materials.length > 0 && (
              <AccordionItem title="Materiály">
                <p className="text-ink-2">{product.materials.map(({ name }) => name).join(", ")}</p>
              </AccordionItem>
            )}
            <AccordionItem title="Rozměry">
              <p className="text-ink-2">{product.dimensions}</p>
            </AccordionItem>
            <AccordionItem title="Doprava a vrácení">
              <p className="text-ink-2">
                Odesíláme do 3 dnů. Doprava je zdarma při nákupu nad {formatPrice(1500)}. Zboží
                můžete vrátit do 14 dnů od převzetí.
              </p>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div className="mx-auto mt-4 w-full max-w-page px-block-edge lg:mt-12 lg:px-gutter">
        <SellerBlock seller={seller} />
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="podobne" className="page-container mt-12 lg:mt-15">
          <SectionHeader
            id="podobne"
            title="Podobné výrobky"
            link={{ label: "Zobrazit kategorii", href: categoryPath(category.slug) }}
            className="mb-5 lg:mb-9"
          />
          <ProductGrid products={similar} />
        </section>
      )}
    </>
  );
}
