"use server";

import { getMissingDetails, productDetailsSchema } from "@marketplace/shared";
import { refresh } from "next/cache";
import { notFound, redirect } from "next/navigation";
import type { FormState } from "@/lib/auth/form-state";
import { NEW_PRODUCT, OWN_PRODUCTS, ownProductPath } from "@/lib/navigation";
import { removeFiles } from "@/lib/media/storage";
import { getUserDb } from "@/lib/supabase/user";
import { isUuid } from "@/lib/uuid";
import { requireApprovedSeller } from "./data";
import { MISSING_MESSAGES, getProductErrors, readProductForm, toProductArgs } from "./form";

const FAILED = "Výrobek se nepodařilo uložit. Zkuste to prosím za chvíli znovu.";

function getProductId(data: FormData): string {
  const id = data.get("productId");
  return isUuid(id) ? id : notFound();
}

/** Creates a draft, or saves an existing product when the form has its id. */
export async function saveProduct(_previous: FormState, data: FormData): Promise<FormState> {
  const productId = data.has("productId") ? getProductId(data) : undefined;
  await requireApprovedSeller(productId ? ownProductPath(productId) : NEW_PRODUCT);

  const form = readProductForm(data);
  const values = {
    title: form.title,
    description: form.description,
    priceCzk: form.priceCzk,
    subcategory: form.subcategory,
    dimensions: form.dimensions,
  };
  const input = productDetailsSchema.safeParse(form);
  if (!input.success) return { errors: getProductErrors(input.error), values };

  const db = await getUserDb();
  const { data: savedId, error } = await db.rpc("save_product", {
    ...toProductArgs(input.data),
    p_product_id: productId,
  });
  if (error?.code === "P0002") notFound();
  if (error) {
    // The database does not let a published product lose a required detail.
    const missing = error.code === "23514" ? getMissingDetails(input.data) : [];
    if (missing.length > 0) {
      const errors = Object.fromEntries(missing.map((name) => [name, MISSING_MESSAGES[name]]));
      return { errors, values };
    }
    console.error("Product not saved:", error.code);
    return { problem: FAILED, values };
  }
  if (!productId) redirect(ownProductPath(savedId));
  refresh();
  return { done: true };
}

/** Publishes a product, or hides it when the pressed button says so. */
export async function publishProduct(_previous: FormState, data: FormData): Promise<FormState> {
  const productId = getProductId(data);
  await requireApprovedSeller(ownProductPath(productId));
  const db = await getUserDb();
  const { error } = await db.rpc("set_product_published", {
    p_product_id: productId,
    p_published: data.get("publish") === "ano",
  });
  if (error?.code === "P0002") notFound();
  if (error && error.code !== "23514") {
    console.error("Product not published or hidden:", error.code);
    return { problem: "Nepodařilo se to. Zkuste to prosím za chvíli znovu." };
  }
  // Something was removed in another tab: the new page lists what is missing.
  refresh();
  return error ? { problem: "Výrobek ještě není úplný." } : { done: true };
}

export async function deleteProduct(_previous: FormState, data: FormData): Promise<FormState> {
  const productId = getProductId(data);
  const sellerId = await requireApprovedSeller(ownProductPath(productId));
  const db = await getUserDb();
  const { data: photos, error: photosError } = await db
    .from("product_images")
    .select("storage_path")
    .eq("product_id", productId);
  // A product that is already gone, e.g. deleted in another tab, is not a problem.
  const { data: deleted, error } = await db
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("seller_id", sellerId)
    .select("id");
  if (error) {
    console.error("Product not deleted:", error.code);
    return { problem: "Výrobek se nepodařilo smazat. Zkuste to prosím za chvíli znovu." };
  }
  if (photosError) console.error("Photos of a deleted product not found:", photosError.code);
  else if (deleted.length > 0) {
    await removeFiles(
      db,
      photos.map(({ storage_path }) => storage_path),
    );
  }
  redirect(OWN_PRODUCTS);
}
