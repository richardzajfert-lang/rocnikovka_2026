"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { verifyEmailLink } from "@/lib/auth/actions";
import { FORGOTTEN_PASSWORD, SIGN_IN } from "@/lib/navigation";
import { TextLink } from "./text-link";
import { useAuthForm } from "./use-auth-form";

interface VerifyLinkFormProps {
  isRecovery: boolean;
  tokenHash: string;
}

export function VerifyLinkForm({ isRecovery, tokenHash }: VerifyLinkFormProps) {
  const { state, pending, formProps } = useAuthForm(verifyEmailLink);
  return (
    <form {...formProps} className="space-y-5">
      {state.problem && (
        <Notice title={state.problem}>
          {isRecovery ? (
            <TextLink href={FORGOTTEN_PASSWORD}>Poslat nový odkaz</TextLink>
          ) : (
            <>
              Zkuste se <TextLink href={SIGN_IN}>přihlásit</TextLink>. Pokud e-mail ještě není
              potvrzený, pošleme vám nový odkaz.
            </>
          )}
        </Notice>
      )}
      <input type="hidden" name="typ" value={isRecovery ? "heslo" : "registrace"} />
      <input type="hidden" name="token_hash" value={tokenHash} />
      <Button type="submit" disabled={pending} className="w-full">
        {isRecovery ? "Pokračovat" : "Potvrdit e-mail"}
      </Button>
    </form>
  );
}
