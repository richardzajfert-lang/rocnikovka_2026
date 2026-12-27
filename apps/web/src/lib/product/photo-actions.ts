"use server";

import { MAX_PRODUCT_IMAGES, buildMediaPath, photoDescriptionSchema } from "@marketplace/shared";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/auth/form-state";
import { signInPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";
import { ownProductPath } from "@/lib/navigation";
import { getUserDb } from "@/lib/supabase/user";
import { isUuid } from "@/lib/uuid";
import { countPhotos, requireApprovedSeller } from "./data";
import { removeFiles } from "./files";

// The arguments come from the browser, so they are checked although they have types.

type Result = { problem?: string };

const FAILED = "Nepodařilo se to. Zkuste to prosím za chvíli znovu.";
const GONE = "Výrobek už neexistuje.";
const CHANGED = "Fotky se mezitím změnily. Zkuste to prosím znovu.";
const FULL = `K výrobku se vejde nejvýš ${MAX_PRODUCT_IMAGES} fotek.`;

async function requireSeller(productId: string) {
  const sellerId = await requireApprovedSeller(ownProductPath(productId));
  const user = await getUser();
  if (!user) redirect(signInPath(ownProductPath(productId)));
  return { sellerId, userId: user.id };
}

/**
 * One-time address for uploading one photo straight to the storage. The session is in cookies that
 * scripts cannot read, so the browser could not get there on its own (ADR 0005).
 */
export async function createPhotoUpload(
  productId: string,
): Promise<Result & { path?: string; url?: string }> {
  if (!isUuid(productId)) return { problem: GONE };
  const { sellerId, userId } = await requireSeller(productId);
  const count = await countPhotos(sellerId, productId);
  if (count === null) return { problem: GONE };
  if (count >= MAX_PRODUCT_IMAGES) return { problem: FULL };

  const db = await getUserDb();
  const path = buildMediaPath(userId, crypto.randomUUID(), "image/jpeg");
  const { data, error } = await db.storage.from("media").createSignedUploadUrl(path);
  if (error) {
    console.error("Upload address not created:", error.message);
    return { problem: FAILED };
  }
  return { path, url: data.signedUrl };
}

/** Attaches an uploaded file to the product. */
export async function addPhoto(productId: string, path: string): Promise<Result> {
  if (!isUuid(productId)) return { problem: GONE };
  const { userId } = await requireSeller(productId);
  const [folder, file, ...rest] = String(path).split("/");
  if (folder !== userId || !file || !isUuid(file.replace(/\.jpg$/, "")) || rest.length > 0) {
    return { problem: FAILED };
  }

  const db = await getUserDb();
  const { error: missing } = await db.storage.from("media").info(path);
  if (missing) {
    console.error("Uploaded photo not found:", missing.message);
    return { problem: FAILED };
  }
  const { error } = await db
    .from("product_images")
    .insert({ product_id: productId, storage_path: path });
  if (error) {
    // A repeated request: the file already belongs to a product and must stay.
    if (error.code === "23505") return {};
    await removeFiles(db, [path]);
    if (error.code === "23514") return { problem: FULL };
    console.error("Photo not saved:", error.code);
    return { problem: FAILED };
  }
  refresh();
  return {};
}

export async function deletePhoto(productId: string, photoId: string): Promise<Result> {
  if (!isUuid(productId) || !isUuid(photoId)) return { problem: FAILED };
  await requireSeller(productId);
  const db = await getUserDb();
  const { data, error } = await db
    .from("product_images")
    .delete()
    .eq("id", photoId)
    .eq("product_id", productId)
    .select("storage_path");
  if (error?.code === "23514") {
    return {
      problem:
        "Zveřejněný výrobek potřebuje alespoň jednu fotku. Přidejte nejdřív jinou, nebo výrobek skryjte.",
    };
  }
  if (error) {
    console.error("Photo not deleted:", error.code);
    return { problem: FAILED };
  }
  await removeFiles(
    db,
    data.map(({ storage_path }) => storage_path),
  );
  refresh();
  return {};
}

/** Stores the order of all photos; the first one is the main photo. */
export async function sortPhotos(productId: string, photoIds: string[]): Promise<Result> {
  if (!isUuid(productId) || !Array.isArray(photoIds) || !photoIds.every(isUuid)) {
    return { problem: FAILED };
  }
  await requireSeller(productId);
  const db = await getUserDb();
  const { error } = await db.rpc("sort_product_images", {
    p_product_id: productId,
    p_image_ids: photoIds,
  });
  if (error && error.code !== "PT409") {
    console.error("Photos not sorted:", error.code);
    return { problem: error.code === "P0002" ? GONE : FAILED };
  }
  refresh();
  return error ? { problem: CHANGED } : {};
}

/** Saves the descriptions of all photos. The fields are named by the ids of the photos. */
export async function savePhotoDescriptions(
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  const productId = data.get("productId");
  if (!isUuid(productId)) return { problem: GONE };
  await requireSeller(productId);

  const errors: Record<string, string> = {};
  const descriptions: { id: string; text: string | null }[] = [];
  for (const [id, value] of data) {
    if (!isUuid(id)) continue;
    const input = photoDescriptionSchema.safeParse(value);
    if (input.success) descriptions.push({ id, text: input.data });
    else errors[id] = input.error.issues[0]?.message ?? FAILED;
  }
  if (Object.keys(errors).length > 0) return { errors };

  const db = await getUserDb();
  const results = await Promise.all(
    descriptions
      .slice(0, MAX_PRODUCT_IMAGES)
      .map(({ id, text }) =>
        db
          .from("product_images")
          .update({ alt_text: text })
          .eq("id", id)
          .eq("product_id", productId),
      ),
  );
  const failed = results.find(({ error }) => error);
  if (failed) {
    console.error("Photo descriptions not saved:", failed.error?.code);
    return { problem: FAILED };
  }
  refresh();
  return { done: true };
}
