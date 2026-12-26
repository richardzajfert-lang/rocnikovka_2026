"use server";

import {
  sellerApplicationSchema,
  sellerDetailsSchema,
  type SellerApplication,
  type SellerDetails,
} from "@marketplace/shared";
import { redirect } from "next/navigation";
import { getFieldErrors, type FormState } from "@/lib/auth/form-state";
import { signInPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";
import { ACCOUNT, BECOME_SELLER, SHOP_DETAILS } from "@/lib/navigation";
import { getUserDb } from "@/lib/supabase/user";

export type SellerField = keyof SellerApplication;

const FAILED = "Údaje se nepodařilo uložit. Zkuste to prosím za chvíli znovu.";

function getValues(data: FormData): Partial<Record<SellerField, string>> {
  const values: Partial<Record<SellerField, string>> = {};
  for (const field of Object.keys(sellerApplicationSchema.shape) as SellerField[]) {
    const value = data.get(field);
    if (typeof value === "string") values[field] = value;
  }
  return values;
}

function toRow(details: SellerDetails) {
  return {
    name: details.name,
    city: details.city,
    craft: details.craft,
    description: details.description,
    quote: details.quote,
    contact_email: details.contactEmail,
    address_street: details.addressStreet,
    address_city: details.addressCity,
    address_postal_code: details.addressPostalCode,
    company_number: details.companyNumber,
  };
}

/** Sends the first application. The database lets every user have only one. */
export async function submitApplication(
  _previous: FormState<SellerField>,
  data: FormData,
): Promise<FormState<SellerField>> {
  const user = await getUser();
  if (!user) redirect(signInPath(BECOME_SELLER));

  const values = getValues(data);
  const input = sellerApplicationSchema.safeParse(values);
  if (!input.success) return { errors: getFieldErrors<SellerField>(input.error), values };

  const db = await getUserDb();
  const { error } = await db
    .from("seller_profiles")
    .insert({ owner_id: user.id, slug: input.data.slug, ...toRow(input.data) });
  if (error?.code === "23505" && error.message.includes("seller_profiles_slug_key")) {
    return { errors: { slug: "Tuto adresu už používá jiný obchod" }, values };
  }
  // The other unique value is the owner: the application has already been sent, e.g. in another tab.
  if (error && error.code !== "23505") {
    console.error("Seller application not saved:", error.code);
    return { problem: FAILED, values };
  }
  redirect(ACCOUNT);
}

/** Saves the details; a rejected application is also sent for another review. */
export async function saveSellerDetails(
  _previous: FormState<SellerField>,
  data: FormData,
): Promise<FormState<SellerField>> {
  const user = await getUser();
  if (!user) redirect(signInPath(SHOP_DETAILS));

  const values = getValues(data);
  const input = sellerDetailsSchema.safeParse(values);
  if (!input.success) return { errors: getFieldErrors<SellerField>(input.error), values };

  const db = await getUserDb();
  const { data: seller, error } = await db
    .from("seller_profiles")
    .update(toRow(input.data))
    .eq("owner_id", user.id)
    .select("status")
    .maybeSingle();
  if (error) {
    console.error("Seller details not saved:", error.code);
    return { problem: FAILED, values };
  }
  if (!seller) redirect(BECOME_SELLER);
  if (seller.status !== "rejected") return { done: true };

  // Rejected while the form was open: the seller has not seen the reason yet.
  if (data.get("resubmit") !== "ano") redirect(ACCOUNT);
  const { error: resubmitError } = await db.rpc("resubmit_seller_application");
  if (resubmitError) {
    console.error("Seller application not sent again:", resubmitError.code);
    return { problem: "Údaje jsou uložené, ale žádost se nepodařilo odeslat.", values };
  }
  redirect(ACCOUNT);
}
