/** Result of a form, returned by its Server Action. Never contains a password. */
export interface FormState<Field extends string = string> {
  /** First message for each invalid field. */
  errors?: Partial<Record<Field, string>>;
  /** Problem of the whole form. */
  problem?: string;
  /** The typed e-mail; fills the field again when the page works without JavaScript. */
  email?: string;
  /** The typed values of a longer form, for the same reason. */
  values?: Partial<Record<Field, string>>;
  /** The form is finished and is replaced by a message. */
  done?: boolean;
}

/** The part of a Zod error used here; Zod itself is a dependency of the shared package only. */
interface ValidationError {
  issues: readonly { path: readonly PropertyKey[]; message: string }[];
}

export function getFieldErrors<Field extends string>(
  error: ValidationError,
): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  for (const { path, message } of error.issues) errors[path[0] as Field] ??= message;
  return errors;
}
