import type { Database } from "@marketplace/shared";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Constants from "expo-constants";
import { getReachableUrl } from "./supabase-url";

let client: SupabaseClient<Database> | undefined;

// Expo puts the values into the app only when they are written like this, in full.
function getSupabaseUrl(): string {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Missing Supabase settings, copy .env.example to .env.local");
  return getReachableUrl(url, Constants.expoConfig?.hostUri);
}

/** Anonymous database client: it sees only what the RLS policies show to every visitor. */
export function getDb(): SupabaseClient<Database> {
  if (!client) {
    const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    if (!key) throw new Error("Missing Supabase settings, copy .env.example to .env.local");
    client = createClient<Database>(getSupabaseUrl(), key, {
      // Without these the screen would wait half a minute before it reports an outage.
      db: { timeout: 10_000, retry: false },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return client;
}

/** Public URL of a file in the `media` storage bucket. */
export function getMediaUrl(path: string): string {
  return `${getSupabaseUrl()}/storage/v1/object/public/media/${path}`;
}
