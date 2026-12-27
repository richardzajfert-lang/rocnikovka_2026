import { startTransition, useActionState, useEffect, useRef, type SubmitEvent } from "react";
import type { FormState } from "@/lib/auth/form-state";

/**
 * Connects a form to its Server Action. After a submit the focus moves to the first invalid field.
 */
export function useAuthForm<Field extends string>(
  serverAction: (previous: FormState<Field>, data: FormData) => Promise<FormState<Field>>,
) {
  const [state, action, pending] = useActionState(serverAction, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus();
  }, [state]);

  // `action` alone works without JavaScript, but React then clears the form after each submit and
  // the user would have to type the password again because of a typo in the e-mail.
  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // The pressed button is included, so one form can offer more actions.
    const { submitter } = event.nativeEvent;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => action(data));
  }

  // The server checks the form and answers in Czech, so the browser messages are off.
  return { state, pending, formProps: { ref, action, onSubmit, noValidate: true } };
}
