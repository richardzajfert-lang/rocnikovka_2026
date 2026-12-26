import { z } from "zod";

/**
 * Seller validation shared by web, mobile and (later) any API.
 * Keep these rules in sync with the CHECK constraints in
 * supabase/migrations (the database is the final authority).
 */

export const sellerStatusSchema = z.enum(["pending", "approved", "rejected"]);
export type SellerStatus = z.infer<typeof sellerStatusSchema>;

/** URL-friendly shop name: lowercase letters, digits and single hyphens, 3-50 chars. */
export const sellerSlugSchema = z
  .string()
  .min(3)
  .max(50)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, digits and single hyphens");

/** Data a seller submits when applying for an account. */
export const sellerApplicationSchema = z.object({
  slug: sellerSlugSchema,
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional(),
  /** Private: readable only by the seller and admins. */
  contactEmail: z.string().trim().email().max(254).optional(),
});
export type SellerApplication = z.infer<typeof sellerApplicationSchema>;
