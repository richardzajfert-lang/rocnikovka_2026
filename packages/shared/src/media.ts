/**
 * Limits for uploaded images. Must match the `media` storage bucket
 * configuration in supabase/migrations (size limit and allowed MIME types).
 */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MiB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export function isAllowedImageType(type: string): type is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

/** Storage path convention: `<user id>/<uuid>.<ext>` (the first folder must be the user id). */
export function buildMediaPath(userId: string, fileId: string, type: AllowedImageType): string {
  const ext = type === "image/jpeg" ? "jpg" : type === "image/png" ? "png" : "webp";
  return `${userId}/${fileId}.${ext}`;
}
