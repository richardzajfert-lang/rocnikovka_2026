import type { Metadata } from "next";
import { PasswordResetForm } from "@/components/auth/password-reset-form";

export const metadata: Metadata = { title: "Zapomenuté heslo" };

export default function ForgottenPasswordPage() {
  return <PasswordResetForm />;
}
