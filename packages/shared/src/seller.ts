import { z } from "zod";
import { emailSchema } from "./auth";

/**
 * Seller validation shared by web, mobile and (later) any API.
 * Keep these rules in sync with the CHECK constraints in
 * supabase/migrations (the database is the final authority).
 */

export const sellerStatusSchema = z.enum(["pending", "approved", "rejected"]);
export type SellerStatus = z.infer<typeof sellerStatusSchema>;

/** Address of the shop: lowercase letters, digits and single hyphens. It never changes. */
export const sellerSlugSchema = z
  .string()
  .trim()
  .min(1, "Vyplňte adresu obchodu")
  .min(3, "Adresa obchodu musí mít alespoň 3 znaky")
  .max(50, "Adresa obchodu může mít nejvýš 50 znaků")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Použijte jen malá písmena bez diakritiky, číslice a jednotlivé pomlčky",
  );

/** Suggests an address of the shop from its name: "Dílna U Šípku" becomes "dilna-u-sipku". */
export function suggestSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, 50)
    .replace(/-$/, "");
}

const requiredText = (max: number, missing: string) =>
  z.string().trim().min(1, missing).max(max, `Použijte nejvýš ${max} znaků`);

/** An empty form field means "not given" and is stored as null. */
const emptyToNull = (value: string) => value || null;

const withoutSpaces = (value: string) => value.replace(/\s/g, "");

/** Czech company number (IČO): 8 digits, the last one is a checksum of the others. */
export function isValidCompanyNumber(value: string): boolean {
  if (!/^[0-9]{8}$/.test(value)) return false;
  const digits = Array.from(value, Number);
  const sum = digits.slice(0, 7).reduce((total, digit, index) => total + digit * (8 - index), 0);
  return digits[7] === (11 - (sum % 11)) % 10;
}

/** What a seller can change at any time. */
export const sellerDetailsSchema = z.object({
  name: requiredText(100, "Vyplňte název obchodu").min(2, "Název musí mít alespoň 2 znaky"),
  /** Town or region shown to the public. */
  city: requiredText(100, "Vyplňte město"),
  craft: requiredText(100, "Vyplňte, co vyrábíte"),
  description: requiredText(2000, "Popište svou tvorbu"),
  quote: z
    .string()
    .trim()
    .max(300, "Použijte nejvýš 300 znaků")
    .transform(emptyToNull)
    .nullable()
    .default(null),
  // Private: only the seller and admins can read everything below.
  contactEmail: emailSchema,
  addressStreet: requiredText(150, "Vyplňte ulici a číslo"),
  addressCity: requiredText(100, "Vyplňte obec"),
  addressPostalCode: z
    .string()
    .transform(withoutSpaces)
    .pipe(
      z
        .string()
        .min(1, "Vyplňte PSČ")
        .regex(/^[0-9]{5}$/, "PSČ má 5 číslic"),
    ),
  companyNumber: z
    .string()
    .transform(withoutSpaces)
    .refine(
      (value) => value === "" || isValidCompanyNumber(value),
      "IČO nesouhlasí, zkontrolujte všech 8 číslic",
    )
    .transform(emptyToNull)
    .nullable()
    .default(null),
});
export type SellerDetails = z.infer<typeof sellerDetailsSchema>;

/** Data a seller submits when applying for an account. */
export const sellerApplicationSchema = sellerDetailsSchema.extend({ slug: sellerSlugSchema });
export type SellerApplication = z.infer<typeof sellerApplicationSchema>;

/** Decision of an admin. Rejecting an approved seller suspends the shop. */
export const sellerReviewSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approved") }),
  z.object({
    decision: z.literal("rejected"),
    reason: z
      .string()
      // Browsers send line breaks as two characters, which would count twice.
      .transform((value) => value.replace(/\r\n/g, "\n"))
      .pipe(requiredText(1000, "Napište důvod")),
  }),
]);
export type SellerReview = z.infer<typeof sellerReviewSchema>;

/** A rejected seller who was approved before has a suspended shop. */
export function isSuspended(seller: { status: SellerStatus; approvedAt: string | null }): boolean {
  return seller.status === "rejected" && seller.approvedAt !== null;
}
