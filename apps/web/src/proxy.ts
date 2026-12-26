import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { SESSION_COOKIE_OPTIONS, fetchWithTimeout } from "@/lib/supabase/session-options";

/**
 * Renews an expiring session, because pages cannot write cookies. It does not decide who may see
 * what: pages do that with `requireUser` and the database with RLS.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const hasSession = request.cookies
    .getAll()
    .some(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name));
  if (!hasSession) return response;

  const { url, key } = getSupabaseEnv();
  const db = createServerClient(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items, headers) => {
        for (const { name, value } of items) request.cookies.set(name, value);
        // The page rendered next has to see the new cookies too.
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  await db.auth.getSession();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:ico|png|jpg|svg|webp)$).*)"],
};
