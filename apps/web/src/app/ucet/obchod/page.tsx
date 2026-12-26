import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { SellerForm } from "@/components/seller/seller-form";
import { requireUser } from "@/lib/auth/user";
import { BECOME_SELLER, SHOP_DETAILS } from "@/lib/navigation";
import { getOwnSeller } from "@/lib/seller/data";

export const metadata: Metadata = { title: "Údaje obchodu" };

export default async function ShopDetailsPage() {
  const user = await requireUser(SHOP_DETAILS);
  const seller = await getOwnSeller(user.id);
  if (!seller) redirect(BECOME_SELLER);
  const { status, rejectionReason, ...values } = seller;
  const isRejected = status === "rejected";
  return (
    <AuthPage
      title="Údaje obchodu"
      lead={isRejected && rejectionReason ? `Důvod zamítnutí: ${rejectionReason}` : undefined}
    >
      <SellerForm mode={isRejected ? "resubmit" : "edit"} values={values} />
    </AuthPage>
  );
}
