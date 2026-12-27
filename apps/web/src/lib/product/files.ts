import type { getUserDb } from "@/lib/supabase/user";

type Db = Awaited<ReturnType<typeof getUserDb>>;

/**
 * Deletes files that no product uses any more. A failure only leaves a file nobody links to, so
 * it is logged and the seller is not bothered with it.
 */
export async function removeFiles(db: Db, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await db.storage.from("media").remove(paths);
  if (error) console.error("Files not removed:", paths.length, error.message);
}
