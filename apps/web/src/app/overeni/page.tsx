import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { VerifyLinkForm } from "@/components/auth/verify-link-form";

export const metadata: Metadata = { title: "Ověření e-mailu", robots: { index: false } };

/** Target of the links in e-mails, see `supabase/templates`. */
export default async function VerifyPage({ searchParams }: PageProps<"/overeni">) {
  const { typ, token_hash: tokenHash } = await searchParams;
  const isRecovery = typ === "heslo";
  return (
    <AuthPage
      title={isRecovery ? "Obnovení hesla" : "Potvrzení e-mailu"}
      lead={
        isRecovery
          ? "Pokračujte k nastavení nového hesla."
          : "Už jen jedno kliknutí a účet je připravený."
      }
    >
      <VerifyLinkForm
        isRecovery={isRecovery}
        tokenHash={typeof tokenHash === "string" ? tokenHash : ""}
      />
    </AuthPage>
  );
}
