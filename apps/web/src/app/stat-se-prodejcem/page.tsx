import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { TextLink } from "@/components/auth/text-link";
import { SellerForm } from "@/components/seller/seller-form";
import { Button } from "@/components/ui/button";
import { signInPath, signUpPath } from "@/lib/auth/return-path";
import { getUser } from "@/lib/auth/user";
import { ACCOUNT, BECOME_SELLER } from "@/lib/navigation";
import { getOwnSeller } from "@/lib/seller/data";

export const metadata: Metadata = { title: "Stát se prodejcem" };

const STEPS = [
  "Vyplníte údaje o sobě a své tvorbě.",
  "Žádost si přečteme a schválíme, nebo napíšeme, co doplnit.",
  "Výsledek uvidíte ve svém účtu.",
];

export default async function BecomeSellerPage() {
  const user = await getUser();
  if (user && (await getOwnSeller(user.id))) redirect(ACCOUNT);
  return (
    <AuthPage title="Staňte se prodejcem" lead="Nabídněte svou ruční tvorbu na tržišti ByHand.">
      <ol className="mb-10 list-decimal space-y-2 pl-5">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {user ? (
        <SellerForm mode="apply" values={{ contactEmail: user.email }} />
      ) : (
        <>
          <Button href={signUpPath(BECOME_SELLER)} className="w-full">
            Vytvořit účet
          </Button>
          <p className="mt-6 text-ink-2">
            Už účet máte? <TextLink href={signInPath(BECOME_SELLER)}>Přihlaste se</TextLink>
          </p>
        </>
      )}
    </AuthPage>
  );
}
