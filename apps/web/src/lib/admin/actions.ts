"use server";

import { sellerReviewSchema } from "@marketplace/shared";
import { refresh } from "next/cache";
import { notFound } from "next/navigation";
import { getFieldErrors, type FormState } from "@/lib/auth/form-state";
import { requireAdmin } from "@/lib/auth/user";
import { getUserDb } from "@/lib/supabase/user";
import { sellerReviewPath } from "./seller-list";

export type ReviewField = "reason";

const FAILED = "Rozhodnutí se nepodařilo uložit. Zkuste to prosím za chvíli znovu.";
const OUTDATED = "Údaje se mezitím změnily. Zkontrolujte je prosím a rozhodněte znovu.";

/** Approves, rejects or suspends a seller. The database checks the admin role once more. */
export async function reviewSeller(
  _previous: FormState<ReviewField>,
  data: FormData,
): Promise<FormState<ReviewField>> {
  const sellerId = data.get("sellerId");
  const updatedAt = data.get("updatedAt");
  if (typeof sellerId !== "string" || typeof updatedAt !== "string") notFound();
  await requireAdmin(sellerReviewPath(sellerId));

  const reason = data.get("reason");
  const values = { reason: typeof reason === "string" ? reason : "" };
  const input = sellerReviewSchema.safeParse({ ...values, decision: data.get("decision") });
  if (!input.success) {
    const errors = getFieldErrors<ReviewField>(input.error);
    return errors.reason ? { errors, values } : { problem: FAILED, values };
  }

  const db = await getUserDb();
  const { error } = await db.rpc("review_seller", {
    p_seller_id: sellerId,
    p_status: input.data.decision,
    p_updated_at: updatedAt,
    p_reason: input.data.decision === "rejected" ? input.data.reason : undefined,
  });
  if (error && error.code !== "PT409") {
    console.error("Seller review not saved:", error.code);
    return { problem: FAILED, values };
  }
  // Shows the new state, or the data that changed since the admin opened the page.
  refresh();
  return error ? { problem: OUTDATED, values } : { done: true };
}
