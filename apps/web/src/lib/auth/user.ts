import { isAuthRetryableFetchError, type User } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";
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

/** Role read from the database on every request, so a removed admin loses access at once. */
export const isAdmin = cache(async (userId: string): Promise<boolean> => {
  const db = await getUserDb();
  const { data, error } = await db.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (error) throw new Error(`Role not loaded: ${error.code}`);
  return data?.role === "admin";
});

/** For admin pages and actions. Other signed-in users get the same page as for a wrong address. */
export async function requireAdmin(path: string): Promise<User> {
  const user = await requireUser(path);
  if (!(await isAdmin(user.id))) notFound();
  return user;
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
