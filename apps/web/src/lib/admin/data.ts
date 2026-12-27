import { sellerStatusSchema, type SellerStatus } from "@marketplace/shared";
import { getUserDb } from "@/lib/supabase/user";
import { SELLERS_PER_PAGE } from "./seller-list";

// RLS shows these data to admins only. Pages still call `requireAdmin` first, because anyone can
// read approved sellers.

export type SellerCounts = Record<SellerStatus, number>;

export interface SellerListItem {
  id: string;
  name: string;
  city: string | null;
  craft: string | null;
  status: SellerStatus;
  approvedAt: string | null;
  submittedAt: string;
}

export interface SellerReviewRecord {
  id: string;
  decision: SellerStatus;
  reason: string | null;
  createdAt: string;
  /** Null when the account of the admin was deleted. */
  reviewer: { id: string; name: string | null } | null;
}

export async function getSellerCounts(): Promise<SellerCounts> {
  const db = await getUserDb();
  async function count(status: SellerStatus): Promise<number> {
    const { count: total, error } = await db
      .from("seller_profiles")
      .select("id", { count: "exact", head: true })
      .eq("status", status);
    if (error || total === null) throw new Error(`Sellers not counted: ${error?.code}`);
    return total;
  }
  const [pending, approved, rejected] = await Promise.all([
    count("pending"),
    count("approved"),
    count("rejected"),
  ]);
  return { pending, approved, rejected };
}

/** Waiting applications from the oldest, the others from the newest change. */
export async function getSellers(status: SellerStatus, page: number): Promise<SellerListItem[]> {
  const db = await getUserDb();
  const start = (page - 1) * SELLERS_PER_PAGE;
  const query = db
    .from("seller_profiles")
    .select("id, name, city, craft, status, approved_at, submitted_at")
    .eq("status", status);
  const sorted =
    status === "pending"
      ? query.order("submitted_at")
      : query.order(status === "approved" ? "approved_at" : "updated_at", { ascending: false });
  const { data, error } = await sorted.order("id").range(start, start + SELLERS_PER_PAGE - 1);
  if (error) throw new Error(`Sellers not loaded: ${error.code}`);
  return data.map((seller) => ({
    id: seller.id,
    name: seller.name,
    city: seller.city,
    craft: seller.craft,
    status: sellerStatusSchema.parse(seller.status),
    approvedAt: seller.approved_at,
    submittedAt: seller.submitted_at,
  }));
}

/** Decisions about one seller from the newest. */
export async function getSellerReviews(sellerId: string): Promise<SellerReviewRecord[]> {
  const db = await getUserDb();
  const { data, error } = await db
    .from("seller_reviews")
    .select("id, decision, reason, created_at, reviewer:profiles(id, display_name)")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Seller reviews not loaded: ${error.code}`);
  return data.map(({ id, decision, reason, created_at, reviewer }) => ({
    id,
    decision: sellerStatusSchema.parse(decision),
    reason,
    createdAt: created_at,
    reviewer: reviewer && { id: reviewer.id, name: reviewer.display_name },
  }));
}
