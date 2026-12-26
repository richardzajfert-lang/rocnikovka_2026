import { isAuthRetryableFetchError, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getUserDb } from "@/lib/supabase/user";
import { signInPath } from "./return-path";

/** Asks Supabase who is signed in, so an ended session or a deleted account is noticed. */
export const getUser = cache(async (): Promise<User | null> => {
  const db = await getUserDb();
  const { data, error } = await db.auth.getUser();
  // An outage is not the same as being signed out.
  if (isAuthRetryableFetchError(error)) throw error;
  return data.user;
});

/** For pages behind sign-in. `path` is the page to return to. */
export async function requireUser(path: string): Promise<User> {
  return (await getUser()) ?? redirect(signInPath(path));
}

/** For the header, which is on every page and must not fail. Never use it to protect data. */
export async function isSignedIn(): Promise<boolean> {
  try {
    const db = await getUserDb();
    const { data } = await db.auth.getClaims();
    return data !== null;
  } catch {
    return false;
  }
}
