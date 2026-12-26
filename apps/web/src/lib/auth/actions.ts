"use server";

import {
  TERMS_VERSION,
  newPasswordFormSchema,
  passwordChangeSchema,
  passwordResetSchema,
  signInSchema,
  signUpSchema,
} from "@marketplace/shared";
import { createClient, type AuthError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCOUNT, NEW_PASSWORD } from "@/lib/navigation";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { fetchWithTimeout } from "@/lib/supabase/session-options";
import { getUserDb } from "@/lib/supabase/user";
import { getFieldErrors, type FormState } from "./form-state";
import { getReturnPath, signInPath } from "./return-path";
import { getUser } from "./user";

export type SignUpField = "email" | "password" | "terms";
export type SignInField = "email" | "password";
export type PasswordChangeField = "currentPassword" | "password";

const RETURN_COOKIE = "zpet";
const TRY_LATER = "Zkuste to prosím za chvíli znovu.";
const TOO_MANY_ATTEMPTS = `Příliš mnoho pokusů. ${TRY_LATER}`;

function getText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

/** Text for an error that no field can fix. Logs the code only, never what the user typed. */
function getProblem(error: AuthError, message: string): string {
  if (error.status === 429) return TOO_MANY_ATTEMPTS;
  console.error("Auth request failed:", error.code, error.status);
  return `${message} ${TRY_LATER}`;
}

/** Supabase has sent an e-mail to this address a moment ago. Only happens to existing accounts. */
function wasJustSent(error: AuthError): boolean {
  return (
    error.code === "over_email_send_rate_limit" && error.message.startsWith("For security purposes")
  );
}

/** Creates an account. The user has to confirm the e-mail before signing in. */
export async function signUp(
  _previous: FormState<SignUpField>,
  data: FormData,
): Promise<FormState<SignUpField>> {
  const email = getText(data, "email");
  const input = signUpSchema.safeParse({
    email,
    password: getText(data, "password"),
    terms: data.get("terms") === "on",
  });
  if (!input.success) return { errors: getFieldErrors<SignUpField>(input.error), email };

  const db = await getUserDb();
  const { error } = await db.auth.signUp({
    email: input.data.email,
    password: input.data.password,
    // The database records the consent with the account, see handle_new_user().
    options: { data: { terms_version: TERMS_VERSION } },
  });
  // Supabase reports an existing account only in some settings. The page must not reveal it.
  const isHidden =
    error &&
    (["user_already_exists", "email_exists"].includes(error.code ?? "") || wasJustSent(error));
  if (!error || isHidden) {
    // Remembered in this browser until the link from the e-mail is opened.
    (await cookies()).set(RETURN_COOKIE, getReturnPath(data.get("zpet")), {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 3600,
    });
    return { done: true, email: input.data.email };
  }

  switch (error.code) {
    case "weak_password":
      return { errors: { password: "Heslo je příliš slabé, zvolte jiné" }, email };
    case "email_address_invalid":
      return { errors: { email: "Na tuto adresu nejde poslat e-mail" }, email };
  }
  return { problem: getProblem(error, "Účet se nepodařilo vytvořit."), email };
}

export async function signIn(
  _previous: FormState<SignInField>,
  data: FormData,
): Promise<FormState<SignInField>> {
  const email = getText(data, "email");
  const input = signInSchema.safeParse({ email, password: getText(data, "password") });
  if (!input.success) return { errors: getFieldErrors<SignInField>(input.error), email };

  const db = await getUserDb();
  const { error } = await db.auth.signInWithPassword(input.data);
  if (!error) redirect(getReturnPath(data.get("zpet")));

  if (error.code === "invalid_credentials") {
    return { problem: "E-mail nebo heslo nesouhlasí.", email };
  }
  // Supabase says this only after a correct password, so it reveals nothing to a stranger.
  if (error.code === "email_not_confirmed") {
    const { error: resendError } = await db.auth.resend({
      type: "signup",
      email: input.data.email,
    });
    if (resendError && !wasJustSent(resendError)) {
      return { problem: getProblem(resendError, "E-mail ještě není potvrzený."), email };
    }
    return { problem: "Nejdřív potvrďte svůj e-mail. Odkaz jsme vám poslali znovu.", email };
  }
  return { problem: getProblem(error, "Přihlášení se nepovedlo."), email };
}

/** Sends a link for choosing a new password. The answer is the same for unknown addresses. */
export async function requestPasswordReset(
  _previous: FormState<"email">,
  data: FormData,
): Promise<FormState<"email">> {
  const email = getText(data, "email");
  const input = passwordResetSchema.safeParse({ email });
  if (!input.success) return { errors: getFieldErrors<"email">(input.error), email };

  const db = await getUserDb();
  const { error } = await db.auth.resetPasswordForEmail(input.data.email);
  if (error && !wasJustSent(error)) {
    // The limit of sent e-mails is reached only by existing accounts, so it stays in the log.
    const problem = getProblem(error, "Odkaz se nepodařilo poslat.");
    if (error.code !== "over_email_send_rate_limit") return { problem, email };
    console.error("Password reset e-mail not sent: the e-mail limit was reached");
  }
  return { done: true, email: input.data.email };
}

/**
 * Uses up the link from an e-mail. It runs after a click on the page, not when the page opens,
 * because mail scanners open links too and the link works only once.
 */
export async function verifyEmailLink(_previous: FormState, data: FormData): Promise<FormState> {
  const isRecovery = data.get("typ") === "heslo";
  const db = await getUserDb();
  const { error } = await db.auth.verifyOtp({
    type: isRecovery ? "recovery" : "signup",
    token_hash: getText(data, "token_hash"),
  });
  if (!error) {
    if (isRecovery) redirect(NEW_PASSWORD);
    const cookieStore = await cookies();
    const returnTo = getReturnPath(cookieStore.get(RETURN_COOKIE)?.value);
    cookieStore.delete(RETURN_COOKIE);
    redirect(returnTo);
  }
  if (error.status === 429 || (error.status ?? 0) >= 500 || !error.status) {
    return { problem: getProblem(error, "Odkaz se nepodařilo ověřit.") };
  }
  return { problem: "Odkaz už neplatí. Mohl vypršet, nebo jste ho už použili." };
}

/** Tries to sign in with a separate client, so the visitor's own session is not touched. */
async function checkPassword(email: string, password: string): Promise<AuthError | null> {
  const { url, key } = getSupabaseEnv();
  const { auth } = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fetchWithTimeout },
  });
  const { error } = await auth.signInWithPassword({ email, password });
  if (!error) await auth.signOut({ scope: "local" });
  return error;
}

/** Saves the password and signs the user out everywhere else. */
async function savePassword(attributes: {
  password: string;
  current_password?: string;
}): Promise<FormState<PasswordChangeField>> {
  const db = await getUserDb();
  const { error } = await db.auth.updateUser(attributes);
  switch (error?.code) {
    case "same_password":
      return { errors: { password: "Nové heslo musí být jiné než současné" } };
    case "weak_password":
      return { errors: { password: "Heslo je příliš slabé, zvolte jiné" } };
    case "current_password_invalid":
      return { errors: { currentPassword: "Současné heslo nesouhlasí" } };
    case "current_password_required":
    case "session_not_found":
      return { problem: "Odkaz už neplatí. Požádejte prosím o nový." };
  }
  if (error) return { problem: getProblem(error, "Heslo se nepodařilo uložit.") };

  const { error: signOutError } = await db.auth.signOut({ scope: "others" });
  if (signOutError) console.error("Other sessions not ended:", signOutError.code);
  return { done: true };
}

/** After the link from the e-mail about a forgotten password. */
export async function setNewPassword(
  _previous: FormState<PasswordChangeField>,
  data: FormData,
): Promise<FormState<PasswordChangeField>> {
  const input = newPasswordFormSchema.safeParse({ password: getText(data, "password") });
  if (!input.success) return { errors: getFieldErrors<PasswordChangeField>(input.error) };
  return savePassword({ password: input.data.password });
}

/**
 * On the account page. The current password is checked here, because Supabase does not ask for it
 * when the session was started by a link from an e-mail, such as the one confirming a new account.
 */
export async function changePassword(
  _previous: FormState<PasswordChangeField>,
  data: FormData,
): Promise<FormState<PasswordChangeField>> {
  const input = passwordChangeSchema.safeParse({
    currentPassword: getText(data, "currentPassword"),
    password: getText(data, "password"),
  });
  if (!input.success) return { errors: getFieldErrors<PasswordChangeField>(input.error) };
  const { currentPassword, password } = input.data;

  const email = (await getUser())?.email;
  if (!email) redirect(signInPath(ACCOUNT));
  const error = await checkPassword(email, currentPassword);
  if (error?.code === "invalid_credentials") {
    return { errors: { currentPassword: "Současné heslo nesouhlasí" } };
  }
  if (error) return { problem: getProblem(error, "Heslo se nepodařilo uložit.") };
  return savePassword({ password, current_password: currentPassword });
}

/** Signs out this browser only. */
export async function signOut(): Promise<void> {
  const db = await getUserDb();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) console.error("Sign-out failed:", error.code, error.status);
  redirect("/");
}
