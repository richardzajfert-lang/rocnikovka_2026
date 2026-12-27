import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { TextLink } from "@/components/auth/text-link";
import { DeleteProductForm, HideProductForm } from "@/components/product-editor/product-controls";
import { ProductForm } from "@/components/product-editor/product-form";
import { getCategories } from "@/lib/catalog/data";
import { OWN_PRODUCTS, ownProductPath, productPath } from "@/lib/navigation";
import { getMaterials, getOwnProduct, requireApprovedSeller } from "@/lib/product/data";
import { isUuid } from "@/lib/uuid";

export const metadata: Metadata = { title: "Úprava výrobku" };

export default async function EditProductPage({ params }: PageProps<"/ucet/vyrobky/[id]">) {
  const { id } = await params;
  const sellerId = await requireApprovedSeller(ownProductPath(id));
  if (!isUuid(id)) notFound();
  const [product, categories, materials] = await Promise.all([
    getOwnProduct(sellerId, id),
    getCategories(),
    getMaterials(),
  ]);
  if (!product) notFound();

  return (
    <AuthPage
      title="Úprava výrobku"
      lead={
        product.isPublished ? (
          <>
            Výrobek je zveřejněný, změny se projeví hned.{" "}
            <TextLink href={productPath(product.slug)}>Zobrazit na webu</TextLink>
          </>
        ) : (
          "Koncept, na webu není vidět."
        )
      }
    >
      <p className="mb-8">
        <TextLink href={OWN_PRODUCTS}>Zpět na moje výrobky</TextLink>
      </p>
      <ProductForm product={product} categories={categories} materials={materials} />
      <section aria-labelledby="odstraneni" className="mt-10 border-t border-line pt-8">
        <h2 id="odstraneni" className="mb-5 font-heading text-subtitle font-medium">
          {product.isPublished ? "Skrytí a smazání" : "Smazání"}
        </h2>
        <div className="flex flex-wrap gap-3">
          {product.isPublished && <HideProductForm productId={product.id} />}
          <DeleteProductForm productId={product.id} title={product.title} />
        </div>
      </section>
    </AuthPage>
  );
}
