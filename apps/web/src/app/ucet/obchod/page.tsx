import { isSuspended } from "@marketplace/shared";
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
  const isRejected = seller.status === "rejected";
  const reasonLabel = isSuspended(seller) ? "Důvod pozastavení" : "Důvod zamítnutí";
  // Only what the form shows; the rest would be sent to the browser for nothing.
  const values = {
    name: seller.name,
    city: seller.city,
    craft: seller.craft,
    description: seller.description,
    quote: seller.quote,
    contactEmail: seller.contactEmail,
    addressStreet: seller.addressStreet,
    addressCity: seller.addressCity,
    addressPostalCode: seller.addressPostalCode,
    companyNumber: seller.companyNumber,
  };
  return (
    <AuthPage
      title="Údaje obchodu"
      lead={
        isRejected && seller.rejectionReason
          ? `${reasonLabel}: ${seller.rejectionReason}`
          : undefined
      }
    >
      <SellerForm mode={isRejected ? "resubmit" : "edit"} values={values} />
    </AuthPage>
  );
}
