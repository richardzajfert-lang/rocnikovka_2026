import type { Database } from "@marketplace/shared";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";
import { SESSION_COOKIE_OPTIONS, fetchWithTimeout } from "./session-options";

/**
 * Database client acting as the signed-in visitor, whose session is kept in cookies. Create a new
 * one for every request. The public catalog uses `getPublicDb` instead.
 */
export async function getUserDb(): Promise<SupabaseClient<Database>> {
  const { url, key } = getSupabaseEnv();
  const cookieStore = await cookies();
  return createServerClient<Database>(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) {
            // Needed only for links with a code. Ours carry a token, so these would just pile up.
            if (name.endsWith("-code-verifier")) continue;
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages cannot write cookies, only Server Actions can. `src/proxy.ts` has already
          // refreshed the session before the page is rendered.
        }
      },
    },
  });
}
