import { ProductGrid } from "@/components/catalog/product-grid";
import { CategoryTiles } from "@/components/home/category-tiles";
import { Hero } from "@/components/home/hero";
import { SellersBlock } from "@/components/home/sellers-block";
import { Values } from "@/components/home/values";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import {
  getCategories,
  getCategoryProductCounts,
  getNewestProducts,
  getSellers,
} from "@/lib/catalog/data";
import { ALL_PRODUCTS, NEWS } from "@/lib/navigation";

/** One row on wide screens. */
const NEWEST_COUNT = 4;
const SELLER_COUNT = 3;

export default async function HomePage() {
  const [categories, productCounts, newest, sellers] = await Promise.all([
    getCategories(),
    getCategoryProductCounts(),
    getNewestProducts(NEWEST_COUNT),
    getSellers(SELLER_COUNT),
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
          link={{ label: "Všechny výrobky", href: ALL_PRODUCTS }}
          className="mb-5 lg:mb-9"
        />
        <CategoryTiles categories={categories} productCounts={productCounts} />
      </section>

      <section aria-labelledby="vybrane-nadpis" className="page-container">
        <SectionHeader
          id="vybrane-nadpis"
          title="Vybrané výrobky"
          link={{ label: "Zobrazit novinky", href: NEWS }}
          className="mb-5 lg:mb-9"
        />
        <ProductGrid products={newest} />
        <Button href={ALL_PRODUCTS} variant="secondary" className="mt-6 w-full lg:hidden">
          Zobrazit všechny
        </Button>
      </section>

      <div className="mx-auto w-full max-w-page px-block-edge">
        <SellersBlock id="tvurci" sellers={sellers} />
      </div>

      <div className="page-container">
        <Values />
      </div>
    </div>
  );
}
