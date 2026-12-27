import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { NewPasswordForm } from "@/components/auth/new-password-form";
import { SellerSection } from "@/components/seller/seller-section";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { isAdmin, requireUser } from "@/lib/auth/user";
import { ACCOUNT, ADMIN_SELLERS } from "@/lib/navigation";
import { getOwnSeller } from "@/lib/seller/data";

export const metadata: Metadata = { title: "Můj účet" };

export default async function AccountPage() {
  const user = await requireUser(ACCOUNT);
  const [seller, canReview] = await Promise.all([getOwnSeller(user.id), isAdmin(user.id)]);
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
      {canReview && (
        <section aria-labelledby="administrace" className="mt-10 border-t border-line pt-8">
          <h2 id="administrace" className="font-heading text-subtitle font-medium">
            Administrace
          </h2>
          <p className="mt-2 text-ink-2">Schvalování a pozastavení prodejců.</p>
          <Button href={ADMIN_SELLERS} variant="secondary" className="mt-6">
            Žádosti prodejců
          </Button>
        </section>
      )}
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
