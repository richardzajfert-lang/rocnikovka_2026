import { buildMediaPath } from "@marketplace/shared";
import type { getUserDb } from "@/lib/supabase/user";
import { isUuid } from "@/lib/uuid";

type Db = Awaited<ReturnType<typeof getUserDb>>;

/** Where the browser sends one file and the path the file will have. */
export interface UploadTarget {
  path: string;
  url: string;
}

/**
 * One-time address for uploading one photo straight to the storage. The session is in cookies that
 * scripts cannot read, so the browser could not get there on its own (ADR 0005).
 */
export async function createUploadTarget(db: Db, userId: string): Promise<UploadTarget | null> {
  const path = buildMediaPath(userId, crypto.randomUUID(), "image/jpeg");
  const { data, error } = await db.storage.from("media").createSignedUploadUrl(path);
  if (error) {
    console.error("Upload address not created:", error.message);
    return null;
  }
  return { path, url: data.signedUrl };
}

/** Whether the path from the browser is an existing file uploaded by this user. */
export async function isUploaded(db: Db, userId: string, path: unknown): Promise<boolean> {
  if (typeof path !== "string") return false;
  const [folder, file, ...rest] = path.split("/");
  if (folder !== userId || !file || !isUuid(file.replace(/\.jpg$/, "")) || rest.length > 0) {
    return false;
  }
  const { error } = await db.storage.from("media").info(path);
  if (error) console.error("Uploaded photo not found:", error.message);
  return !error;
}

/**
 * Deletes files that nothing uses any more. A failure only leaves a file nobody links to, so
 * it is logged and the seller is not bothered with it.
 */
export async function removeFiles(db: Db, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await db.storage.from("media").remove(paths);
  if (error) console.error("Files not removed:", paths.length, error.message);
}
