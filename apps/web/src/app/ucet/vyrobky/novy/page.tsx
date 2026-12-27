import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { ProductForm } from "@/components/product-editor/product-form";
import { getCategories } from "@/lib/catalog/data";
import { NEW_PRODUCT } from "@/lib/navigation";
import { getMaterials, requireApprovedSeller } from "@/lib/product/data";

export const metadata: Metadata = { title: "Nový výrobek" };

export default async function NewProductPage() {
  await requireApprovedSeller(NEW_PRODUCT);
  const [categories, materials] = await Promise.all([getCategories(), getMaterials()]);
  return (
    <AuthPage
      title="Nový výrobek"
      lead="Nejdřív vznikne koncept, který uvidíte jen vy. Stačí název, fotky a ostatní údaje doplníte potom."
    >
      <ProductForm product={null} categories={categories} materials={materials} />
    </AuthPage>
  );
}
