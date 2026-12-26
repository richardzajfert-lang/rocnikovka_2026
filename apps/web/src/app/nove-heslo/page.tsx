import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { NewPasswordForm } from "@/components/auth/new-password-form";
import { getUser } from "@/lib/auth/user";
import { FORGOTTEN_PASSWORD } from "@/lib/navigation";

export const metadata: Metadata = { title: "Nové heslo" };

/** Opens after the link from the e-mail has signed the user in. */
export default async function NewPasswordPage() {
  const user = await getUser();
  if (!user) redirect(FORGOTTEN_PASSWORD);
  return (
    <AuthPage title="Nastavte si nové heslo">
      <NewPasswordForm email={user.email ?? ""} isRecovery />
    </AuthPage>
  );
}
