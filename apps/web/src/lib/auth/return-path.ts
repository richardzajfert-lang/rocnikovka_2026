import { ACCOUNT, SIGN_IN, SIGN_UP } from "@/lib/navigation";

const BASE = "http://local.invalid";

/** Page to open after signing in. Anything outside this website is replaced by the account. */
export function getReturnPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return ACCOUNT;
  if (!URL.canParse(value, BASE)) return ACCOUNT;
  const { origin, pathname, search } = new URL(value, BASE);
  // Browsers read a path starting with two slashes as another website.
  if (origin !== BASE || pathname.startsWith("//")) return ACCOUNT;
  return pathname + search;
}

export function signInPath(returnTo: string): string {
  return `${SIGN_IN}?${new URLSearchParams({ zpet: returnTo })}`;
}

export function signUpPath(returnTo: string): string {
  return `${SIGN_UP}?${new URLSearchParams({ zpet: returnTo })}`;
}
