import { sellerStatusSchema, type SellerDetails, type SellerStatus } from "@marketplace/shared";
import { getUserDb } from "@/lib/supabase/user";

/** Older sellers may miss details that are required today. */
type StoredDetails = { [Key in keyof SellerDetails]: SellerDetails[Key] | null };

export interface OwnSeller extends StoredDetails {
  slug: string;
  status: SellerStatus;
  rejectionReason: string | null;
}

/** Application or shop of the signed-in user with the private details; null before applying. */
export async function getOwnSeller(userId: string): Promise<OwnSeller | null> {
  const db = await getUserDb();
  const { data: seller, error } = await db
    .from("seller_profiles")
    .select("id, slug, name, city, craft, description, quote, status, rejection_reason")
    // RLS also shows approved shops of other sellers.
    .eq("owner_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Own seller not loaded: ${error.code}`);
  if (!seller) return null;

  const { data: details, error: detailsError } = await db
    .rpc("get_seller_private_details", { p_seller_id: seller.id })
    .single();
  if (detailsError) throw new Error(`Private seller details not loaded: ${detailsError.code}`);

  return {
    slug: seller.slug,
    name: seller.name,
    city: seller.city,
    craft: seller.craft,
    description: seller.description,
    quote: seller.quote,
    status: sellerStatusSchema.parse(seller.status),
    rejectionReason: seller.rejection_reason,
    contactEmail: details.contact_email,
    addressStreet: details.address_street,
    addressCity: details.address_city,
    addressPostalCode: details.address_postal_code,
    companyNumber: details.company_number,
  };
}
