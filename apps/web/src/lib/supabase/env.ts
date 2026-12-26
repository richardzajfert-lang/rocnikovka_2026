/** Address and public key of the Supabase project. Read when needed, so the build works without. */
export function getSupabaseEnv(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase settings, copy .env.example to apps/web/.env.local");
  }
  return { url, key };
}
