"use client";

import { MIN_PASSWORD_LENGTH } from "@marketplace/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { signUp } from "@/lib/auth/actions";
import { signInPath } from "@/lib/auth/return-path";
import { COMING_SOON } from "@/lib/navigation";
import { AuthPage } from "./auth-page";
import { FormResult } from "./form-result";
import { TextLink } from "./text-link";
import { useAuthForm } from "./use-auth-form";

/** `returnTo` is the page to open after the e-mail is confirmed. */
export function SignUpForm({ returnTo }: { returnTo: string }) {
  const { state, pending, formProps } = useAuthForm(signUp);

  if (state.done) {
    return (
      <AuthPage title="Potvrďte svůj e-mail">
        <FormResult>
          <p>
            Na adresu <strong className="break-words text-ink">{state.email}</strong> jsme poslali
            odkaz. Otevřete ho a účet bude připravený.
          </p>
          <p>
            E-mail nepřišel? Podívejte se do nevyžádané pošty. Pokud už u nás účet máte, rovnou se{" "}
            <TextLink href={signInPath(returnTo)}>přihlaste</TextLink>.
          </p>
        </FormResult>
      </AuthPage>
    );
  }

  return (
    <AuthPage title="Vytvořte si účet" lead="S jedním účtem můžete nakupovat i prodávat.">
      <form {...formProps} className="space-y-5">
        {state.problem && <Notice title={state.problem} />}
        <input type="hidden" name="zpet" value={returnTo} />
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          error={state.errors?.email}
        />
        <PasswordInput
          label="Heslo"
          name="password"
          autoComplete="new-password"
          required
          hint={`Alespoň ${MIN_PASSWORD_LENGTH} znaků`}
          error={state.errors?.password}
        />
        <Checkbox
          name="terms"
          required
          label={
            <>
              Souhlasím s{" "}
              <TextLink href={COMING_SOON} target="_blank">
                obchodními podmínkami
              </TextLink>
            </>
          }
          error={state.errors?.terms}
        />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Vytváříme účet…" : "Vytvořit účet"}
        </Button>
      </form>
      <p className="mt-8 border-t border-line pt-6 text-ink-2">
        Už účet máte? <TextLink href={signInPath(returnTo)}>Přihlaste se</TextLink>
      </p>
    </AuthPage>
  );
}
