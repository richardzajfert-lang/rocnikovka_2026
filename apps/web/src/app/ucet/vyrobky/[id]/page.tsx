import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { TextLink } from "@/components/auth/text-link";
import { DeleteProductForm } from "@/components/product-editor/delete-product-form";
import { PhotoManager } from "@/components/product-editor/photo-manager";
import { ProductForm } from "@/components/product-editor/product-form";
import { PublicationForm } from "@/components/product-editor/publication-form";
import { getCategories } from "@/lib/catalog/data";
import { OWN_PRODUCTS, ownProductPath, productPath } from "@/lib/navigation";
import { getMaterials, getOwnProduct, requireApprovedSeller } from "@/lib/product/data";
import { getMissingNames } from "@/lib/product/missing";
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
      <section aria-labelledby="fotky">
        <h2 id="fotky" className="mb-4 font-heading text-subtitle font-medium">
          Fotky
        </h2>
        <PhotoManager productId={product.id} title={product.title} photos={product.photos} />
      </section>
      <section aria-labelledby="udaje" className="mt-10 border-t border-line pt-8">
        <h2 id="udaje" className="mb-5 font-heading text-subtitle font-medium">
          Údaje
        </h2>
        <ProductForm product={product} categories={categories} materials={materials} />
      </section>
      <section aria-labelledby="zverejneni" className="mt-10 border-t border-line pt-8">
        <h2 id="zverejneni" className="mb-4 font-heading text-subtitle font-medium">
          Zveřejnění
        </h2>
        <PublicationForm
          productId={product.id}
          isPublished={product.isPublished}
          missing={getMissingNames(product)}
        />
      </section>
      <section aria-labelledby="smazani" className="mt-10 border-t border-line pt-8">
        <h2 id="smazani" className="mb-5 font-heading text-subtitle font-medium">
          Smazání
        </h2>
        <DeleteProductForm productId={product.id} title={product.title} />
      </section>
    </AuthPage>
  );
}
