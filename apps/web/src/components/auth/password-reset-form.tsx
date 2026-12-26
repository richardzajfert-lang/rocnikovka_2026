"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { requestPasswordReset } from "@/lib/auth/actions";
import { SIGN_IN } from "@/lib/navigation";
import { AuthPage } from "./auth-page";
import { FormResult } from "./form-result";
import { TextLink } from "./text-link";
import { useAuthForm } from "./use-auth-form";

export function PasswordResetForm() {
  const { state, pending, formProps } = useAuthForm(requestPasswordReset);

  if (state.done) {
    return (
      <AuthPage title="Podívejte se do e-mailu">
        <FormResult>
          <p>
            Pokud u nás má adresa <strong className="break-words text-ink">{state.email}</strong>{" "}
            účet, poslali jsme na ni odkaz k nastavení nového hesla.
          </p>
          <p>E-mail nepřišel? Podívejte se do nevyžádané pošty nebo to za chvíli zkuste znovu.</p>
        </FormResult>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Zapomenuté heslo" lead="Pošleme vám odkaz, přes který si nastavíte nové.">
      <form {...formProps} className="space-y-5">
        {state.problem && <Notice title={state.problem} />}
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          error={state.errors?.email}
        />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Posíláme…" : "Poslat odkaz"}
        </Button>
      </form>
      <p className="mt-8 border-t border-line pt-6 text-ink-2">
        Vzpomněli jste si? <TextLink href={SIGN_IN}>Přihlaste se</TextLink>
      </p>
    </AuthPage>
  );
}
