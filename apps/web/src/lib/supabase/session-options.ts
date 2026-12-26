import type { CookieOptionsWithName } from "@supabase/ssr";

/** Cookies with the session. Only the server reads them, so scripts in the page cannot. */
export const SESSION_COOKIE_OPTIONS: CookieOptionsWithName = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

/** An outage must not leave the visitor waiting for half a minute. */
export const fetchWithTimeout: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(5000) });
