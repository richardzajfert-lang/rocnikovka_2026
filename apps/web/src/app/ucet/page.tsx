import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { NewPasswordForm } from "@/components/auth/new-password-form";
import { SellerSection } from "@/components/seller/seller-section";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/user";
import { ACCOUNT } from "@/lib/navigation";
import { getOwnSeller } from "@/lib/seller/data";

export const metadata: Metadata = { title: "Můj účet" };

export default async function AccountPage() {
  const user = await requireUser(ACCOUNT);
  const seller = await getOwnSeller(user.id);
  return (
    <AuthPage title="Můj účet">
      <p className="text-ink-2">
        Přihlášený e-mail: <strong className="break-words text-ink">{user.email}</strong>
      </p>
      <form action={signOut} className="mt-5">
        <Button type="submit" variant="secondary">
          Odhlásit se
        </Button>
      </form>
      <SellerSection seller={seller} />
      <section aria-labelledby="zmena-hesla" className="mt-10 border-t border-line pt-8">
        <h2 id="zmena-hesla" className="mb-6 font-heading text-subtitle font-medium">
          Změna hesla
        </h2>
        <NewPasswordForm email={user.email ?? ""} />
      </section>
    </AuthPage>
  );
}
