import { sellerStatusSchema, type SellerDetails, type SellerStatus } from "@marketplace/shared";
import { getUserDb } from "@/lib/supabase/user";

/** Older sellers may miss details that are required today. */
type StoredDetails = { [Key in keyof SellerDetails]: SellerDetails[Key] | null };

export interface Seller extends StoredDetails {
  id: string;
  slug: string;
  name: string;
  status: SellerStatus;
  rejectionReason: string | null;
  logoPath: string | null;
  workshopPath: string | null;
  /** First approval; null for a seller who was never approved. */
  approvedAt: string | null;
  submittedAt: string;
  /** Exactly as the database sent it: `review_seller` compares it, a `Date` would round it. */
  updatedAt: string;
}

/** Seller with the private details, which only the owner and admins can read. */
async function getSeller(column: "id" | "owner_id", value: string): Promise<Seller | null> {
  const db = await getUserDb();
  const { data: seller, error } = await db
    .from("seller_profiles")
    .select(
      "id, slug, name, city, craft, description, quote, logo_path, workshop_path, status, rejection_reason, approved_at, submitted_at, updated_at",
    )
    .eq(column, value)
    .maybeSingle();
  if (error) throw new Error(`Seller not loaded: ${error.code}`);
  if (!seller) return null;

  // Read after `updated_at`: if the seller saves in between, the decision is refused as outdated.
  const { data: details, error: detailsError } = await db
    .rpc("get_seller_private_details", { p_seller_id: seller.id })
    .single();
  if (detailsError) throw new Error(`Private seller details not loaded: ${detailsError.code}`);

  return {
    id: seller.id,
    slug: seller.slug,
    name: seller.name,
    city: seller.city,
    craft: seller.craft,
    description: seller.description,
    quote: seller.quote,
    logoPath: seller.logo_path,
    workshopPath: seller.workshop_path,
    status: sellerStatusSchema.parse(seller.status),
    rejectionReason: seller.rejection_reason,
    approvedAt: seller.approved_at,
    submittedAt: seller.submitted_at,
    updatedAt: seller.updated_at,
    contactEmail: details.contact_email,
    addressStreet: details.address_street,
    addressCity: details.address_city,
    addressPostalCode: details.address_postal_code,
    companyNumber: details.company_number,
  };
}

/** Application or shop of the signed-in user; null before applying. */
export function getOwnSeller(userId: string): Promise<Seller | null> {
  return getSeller("owner_id", userId);
}

/** Any seller, for admin pages. Call `requireAdmin` first. */
export function getSellerForReview(id: string): Promise<Seller | null> {
  return getSeller("id", id);
}
