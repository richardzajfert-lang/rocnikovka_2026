"use client";

import { MIN_PASSWORD_LENGTH } from "@marketplace/shared";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PasswordInput } from "@/components/ui/password-input";
import { changePassword, setNewPassword } from "@/lib/auth/actions";
import { ACCOUNT, FORGOTTEN_PASSWORD } from "@/lib/navigation";
import { FormResult } from "./form-result";
import { TextLink } from "./text-link";
import { useAuthForm } from "./use-auth-form";

interface NewPasswordFormProps {
  /** E-mail of the account, so password managers update the right entry. */
  email: string;
  /** After a link from an e-mail the user does not know the current password. */
  isRecovery?: boolean;
}

export function NewPasswordForm({ email, isRecovery = false }: NewPasswordFormProps) {
  const { state, pending, formProps } = useAuthForm(isRecovery ? setNewPassword : changePassword);

  if (state.done) {
    return (
      <FormResult>
        <p>
          <strong className="text-ink">Nové heslo je uložené.</strong> Na ostatních zařízeních jsme
          vás odhlásili.
        </p>
        {isRecovery && (
          <p>
            <TextLink href={ACCOUNT}>Přejít na můj účet</TextLink>
          </p>
        )}
      </FormResult>
    );
  }

  return (
    <form {...formProps} className="space-y-5">
      {state.problem && (
        <Notice title={state.problem}>
          {isRecovery && <TextLink href={FORGOTTEN_PASSWORD}>Poslat nový odkaz</TextLink>}
        </Notice>
      )}
      <input type="text" autoComplete="username" value={email} readOnly hidden />
      {!isRecovery && (
        <PasswordInput
          label="Současné heslo"
          name="currentPassword"
          autoComplete="current-password"
          required
          error={state.errors?.currentPassword}
        />
      )}
      <PasswordInput
        label="Nové heslo"
        name="password"
        autoComplete="new-password"
        required
        hint={`Alespoň ${MIN_PASSWORD_LENGTH} znaků`}
        error={state.errors?.password}
      />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Ukládáme…" : "Uložit nové heslo"}
      </Button>
    </form>
  );
}
