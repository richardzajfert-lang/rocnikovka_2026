import { z } from "zod";

/** Must match `minimum_password_length` in the Supabase Auth settings. */
export const MIN_PASSWORD_LENGTH = 10;
/** Supabase Auth refuses longer passwords; letters with diacritics take two bytes. */
const MAX_PASSWORD_BYTES = 72;

/**
 * Version of the terms a new user agrees to, stored with the account. The terms are not written
 * yet; when they are, change the value and ask the existing users again.
 */
export const TERMS_VERSION = "navrh";

/** `TextEncoder` is missing in the types of this package, it must work on web and mobile. */
function countUtf8Bytes(text: string): number {
  let bytes = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Vyplňte e-mail")
  .max(254, "E-mail je příliš dlouhý")
  .pipe(z.email("Zadejte e-mail ve tvaru jmeno@domena.cz"));

/** For choosing a password, not for signing in. */
export const newPasswordSchema = z
  .string()
  .min(1, "Vyplňte heslo")
  .min(MIN_PASSWORD_LENGTH, `Heslo musí mít alespoň ${MIN_PASSWORD_LENGTH} znaků`)
  .refine(
    (password) => countUtf8Bytes(password) <= MAX_PASSWORD_BYTES,
    "Heslo je příliš dlouhé, zkraťte ho",
  );

export const signUpSchema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
  terms: z.literal(true, "Bez souhlasu s podmínkami účet nevytvoříme"),
});
export type SignUp = z.infer<typeof signUpSchema>;

/** The current password is only checked for presence, older ones may follow older rules. */
const currentPasswordSchema = z.string().min(1, "Vyplňte heslo");

export const signInSchema = z.object({ email: emailSchema, password: currentPasswordSchema });

export const passwordResetSchema = z.object({ email: emailSchema });

export const newPasswordFormSchema = z.object({ password: newPasswordSchema });

export const passwordChangeSchema = z.object({
  currentPassword: currentPasswordSchema,
  password: newPasswordSchema,
});
