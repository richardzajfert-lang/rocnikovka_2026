"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { signIn } from "@/lib/auth/actions";
import { signUpPath } from "@/lib/auth/return-path";
import { FORGOTTEN_PASSWORD } from "@/lib/navigation";
import { AuthPage } from "./auth-page";
import { TextLink } from "./text-link";
import { useAuthForm } from "./use-auth-form";

/** `returnTo` is the page to open after signing in. */
export function SignInForm({ returnTo }: { returnTo: string }) {
  const { state, pending, formProps } = useAuthForm(signIn);
  return (
    <AuthPage title="Přihlaste se">
      <form {...formProps} className="space-y-5">
        {state.problem && <Notice title={state.problem} />}
        <input type="hidden" name="zpet" value={returnTo} />
        <Input
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          error={state.errors?.email}
        />
        <PasswordInput
          label="Heslo"
          name="password"
          autoComplete="current-password"
          required
          error={state.errors?.password}
        />
        <p>
          <TextLink href={FORGOTTEN_PASSWORD}>Zapomněli jste heslo?</TextLink>
        </p>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Přihlašujeme…" : "Přihlásit se"}
        </Button>
      </form>
      <p className="mt-8 border-t border-line pt-6 text-ink-2">
        Ještě účet nemáte? <TextLink href={signUpPath(returnTo)}>Vytvořte si ho</TextLink>
      </p>
    </AuthPage>
  );
}
