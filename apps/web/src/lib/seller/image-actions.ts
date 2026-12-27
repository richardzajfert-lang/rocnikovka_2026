"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { signInPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";
import {
  createUploadTarget,
  isUploaded,
  removeFiles,
  type UploadTarget,
} from "@/lib/media/storage";
import { SHOP_DETAILS } from "@/lib/navigation";
import { getUserDb } from "@/lib/supabase/user";
import type { SellerImageKind } from "./image-kind";

// The arguments come from the browser, so they are checked although they have types.

type Result = { problem?: string };

const FAILED = "Nepodařilo se to. Zkuste to prosím za chvíli znovu.";
const LOCKED = "Obrázky teď nejde měnit. Obnovte prosím stránku.";
const CHANGED = "Obrázek se mezitím změnil. Obnovte prosím stránku a zkuste to znovu.";

function getColumn(kind: SellerImageKind) {
  if (kind === "logo") return "logo_path";
  if (kind === "workshop") return "workshop_path";
  return null;
}

/** The signed-in user with their shop; no shop when it is rejected, suspended or missing. */
async function getEditableShop() {
  const user = await getUser();
  if (!user) redirect(signInPath(SHOP_DETAILS));
  const db = await getUserDb();
  const { data: shop, error } = await db
    .from("seller_profiles")
    .select("id, logo_path, workshop_path")
    .eq("owner_id", user.id)
    .in("status", ["pending", "approved"])
    .maybeSingle();
  if (error) console.error("Shop not loaded:", error.code);
  return { db, userId: user.id, shop };
}

export async function createSellerImageUpload(): Promise<Result & Partial<UploadTarget>> {
  const { db, userId, shop } = await getEditableShop();
  if (!shop) return { problem: LOCKED };
  return (await createUploadTarget(db, userId)) ?? { problem: FAILED };
}

/** Uses an uploaded file as the logo or the workshop photo and deletes the previous one. */
export async function setSellerImage(kind: SellerImageKind, path: string): Promise<Result> {
  const column = getColumn(kind);
  if (!column) return { problem: FAILED };
  const { db, userId, shop } = await getEditableShop();
  if (!(await isUploaded(db, userId, path))) return { problem: FAILED };
  // A repeated request: the file is already in use and must stay.
  if (shop?.[column] === path) return {};
  const problem = shop ? await replaceImage(db, shop, column, path) : LOCKED;
  if (problem) {
    await removeFiles(db, [path]);
    return { problem };
  }
  refresh();
  return {};
}

export async function removeSellerImage(kind: SellerImageKind): Promise<Result> {
  const column = getColumn(kind);
  if (!column) return { problem: FAILED };
  const { db, shop } = await getEditableShop();
  if (!shop) return { problem: LOCKED };
  const problem = await replaceImage(db, shop, column, null);
  if (problem) return { problem };
  refresh();
  return {};
}

type ImageColumn = NonNullable<ReturnType<typeof getColumn>>;
type Shop = { id: string } & Record<ImageColumn, string | null>;

/** Returns a problem, or nothing after a success. */
async function replaceImage(
  db: Awaited<ReturnType<typeof getUserDb>>,
  shop: Shop,
  column: ImageColumn,
  path: string | null,
): Promise<string | undefined> {
  const previous = shop[column];
  const update = db
    .from("seller_profiles")
    .update(column === "logo_path" ? { logo_path: path } : { workshop_path: path })
    .eq("id", shop.id)
    .in("status", ["pending", "approved"]);
  // Only over the image read before. Two uploads at once would otherwise leave a file behind.
  const { data, error } = await (
    previous === null ? update.is(column, null) : update.eq(column, previous)
  ).select("id");
  if (error) {
    console.error("Seller image not saved:", error.code);
    return FAILED;
  }
  if (data.length === 0) return CHANGED;
  if (previous !== null) await removeFiles(db, [previous]);
}
