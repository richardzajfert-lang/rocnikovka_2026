import type { Product } from "@marketplace/shared";
import { ProductGrid } from "@/components/catalog/product-grid";
import { CategoryTiles } from "@/components/home/category-tiles";
import { Hero } from "@/components/home/hero";
import { SellersBlock } from "@/components/home/sellers-block";
import { Values } from "@/components/home/values";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import {
  getCardContext,
  getCategories,
  getFeaturedProducts,
  getProducts,
  getSellers,
} from "@/lib/catalog/data";
import { COMING_SOON } from "@/lib/navigation";

function countBy(products: readonly Product[], key: "categorySlug" | "sellerSlug") {
  const counts = new Map<string, number>();
  for (const product of products) counts.set(product[key], (counts.get(product[key]) ?? 0) + 1);
  return counts;
}

export default async function HomePage() {
  const [categories, sellers, products, featured, cardContext] = await Promise.all([
    getCategories(),
    getSellers(),
    getProducts(),
    getFeaturedProducts(),
    getCardContext(),
  ]);
  return (
    <div className="flex flex-col gap-10 pt-4 lg:gap-22 lg:pt-6">
      <div className="mx-auto w-full max-w-page px-block-edge">
        <Hero />
      </div>

      <section
        id="kategorie"
        aria-labelledby="kategorie-nadpis"
        className="page-container scroll-mt-6"
      >
        <SectionHeader
          id="kategorie-nadpis"
          title="Nakupujte podle kategorie"
          shortTitle="Kategorie"
          link={{ label: "Všechny výrobky", href: COMING_SOON }}
          className="mb-5 lg:mb-9"
        />
        <CategoryTiles categories={categories} productCounts={countBy(products, "categorySlug")} />
      </section>

      <section aria-labelledby="vybrane-nadpis" className="page-container">
        <SectionHeader
          id="vybrane-nadpis"
          title="Vybrané výrobky"
          link={{ label: "Zobrazit novinky", href: COMING_SOON }}
          className="mb-5 lg:mb-9"
        />
        <ProductGrid products={featured} {...cardContext} />
        <Button href={COMING_SOON} variant="secondary" className="mt-6 w-full lg:hidden">
          Zobrazit všechny
        </Button>
      </section>

      <div className="mx-auto w-full max-w-page px-block-edge">
        <SellersBlock
          id="tvurci"
          sellers={sellers.slice(0, 3)}
          productCounts={countBy(products, "sellerSlug")}
        />
      </div>

      <div className="page-container">
        <Values />
      </div>
    </div>
  );
}
