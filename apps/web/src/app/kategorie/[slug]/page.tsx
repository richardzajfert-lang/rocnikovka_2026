import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryCatalog } from "@/components/catalog/category-catalog";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import {
  getCardContext,
  getCategories,
  getCategory,
  getProductsByCategory,
} from "@/lib/catalog/data";

// Unknown categories are resolved before the response starts, so they get a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return (await getCategories()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/kategorie/[slug]">): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return category ? { title: category.name, description: category.description } : {};
}

export default async function CategoryPage({ params }: PageProps<"/kategorie/[slug]">) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const [products, cardContext] = await Promise.all([
    getProductsByCategory(slug),
    getCardContext(),
  ]);
  return (
    <>
      <div className="page-container pt-4 pb-4 lg:pt-5 lg:pb-7">
        <Breadcrumbs items={[{ label: category.name }]} />
      </div>
      <CategoryCatalog category={category} products={products} cardContext={cardContext} />
    </>
  );
}
