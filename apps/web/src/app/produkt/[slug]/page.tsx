import { MATERIAL_LABELS, formatPrice } from "@marketplace/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FavoriteLink } from "@/components/catalog/favorite-link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { BuyButton } from "@/components/product/buy-button";
import { Gallery } from "@/components/product/gallery";
import { SellerBlock } from "@/components/product/seller-block";
import { StickyBuyBar } from "@/components/product/sticky-buy-bar";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { ChipRadioGroup } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { SectionHeader } from "@/components/ui/section-header";
import {
  countProductsBySeller,
  getCardContext,
  getCategory,
  getProduct,
  getProducts,
  getSeller,
  getSimilarProducts,
} from "@/lib/catalog/data";
import { categoryPath } from "@/lib/navigation";

// Unknown products are resolved before the response starts, so they get a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.title, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/produkt/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [seller, category, similar, sellerProductCount, cardContext] = await Promise.all([
    getSeller(product.sellerSlug),
    getCategory(product.categorySlug),
    getSimilarProducts(product),
    countProductsBySeller(product.sellerSlug),
    getCardContext(),
  ]);
  if (!seller || !category) notFound();

  const { title, option } = product;
  const inStock = product.stock > 0;
  const favorite = cardContext.favoriteSlugs.includes(product.slug);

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
            action={<FavoriteLink title={title} favorite={favorite} className="lg:hidden" />}
          />
        </div>
        <div className="px-gutter pt-5 lg:px-0 lg:pt-0">
          <p className="type-label text-muted">
            {seller.name} · {category.name}
          </p>
          <h1 className="mt-2 font-heading text-product-title font-medium">{title}</h1>
          <p className="mt-2 text-price font-bold">{formatPrice(product.priceCzk)}</p>
          <p className="mt-1.5 text-small text-muted">
            Včetně DPH · {inStock ? `Skladem ${product.stock} ks` : "Vyprodáno"}
          </p>
          {option && (
            <div className="mt-6">
              <ChipRadioGroup
                legend={option.name}
                name="varianta"
                options={option.values}
                defaultValue={option.values[Math.floor(option.values.length / 2)]}
              />
            </div>
          )}
          <div className="mt-6 flex gap-3 max-lg:hidden">
            <BuyButton label="Přidat do košíku" inStock={inStock} className="min-h-14 grow" />
            <FavoriteLink title={title} favorite={favorite} variant="outline" />
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-small text-ink-2 max-lg:flex-col">
            {[`Ručně vyrobeno · ${seller.city}`, "Odesíláme do 3 dnů"].map((text) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon name="check" size={16} />
                {text}
              </li>
            ))}
          </ul>
          <Accordion className="mt-7">
            <AccordionItem title="Popis" defaultOpen>
              <p className="text-ink-2">{product.description}</p>
            </AccordionItem>
            <AccordionItem title="Materiály">
              <p className="text-ink-2">
                {product.materials.map((material) => MATERIAL_LABELS[material]).join(", ")}
              </p>
            </AccordionItem>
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
        <SellerBlock seller={seller} productCount={sellerProductCount} />
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="podobne" className="page-container mt-12 lg:mt-15">
          <SectionHeader
            id="podobne"
            title="Podobné výrobky"
            link={{ label: "Zobrazit kategorii", href: categoryPath(category.slug) }}
            className="mb-5 lg:mb-9"
          />
          <ProductGrid products={similar} {...cardContext} />
        </section>
      )}

      <StickyBuyBar priceCzk={product.priceCzk} inStock={inStock} />
    </>
  );
}
