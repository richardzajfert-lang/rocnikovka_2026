import type { Database } from "@marketplace/shared";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { getSupabaseEnv } from "./env";

let client: SupabaseClient<Database> | undefined;

/**
 * Anonymous database client for Server Components: it sees only what the RLS policies show to
 * visitors. Every page that uses it is rendered on each request, with nothing cached.
 */
export async function getPublicDb(): Promise<SupabaseClient<Database>> {
  await connection();
  if (!client) {
    const { url, key } = getSupabaseEnv();
    client = createClient<Database>(url, key, {
      // Without these a page would wait half a minute before it reports an outage.
      db: { timeout: 5000, retry: false },
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
  }
  return client;
}
