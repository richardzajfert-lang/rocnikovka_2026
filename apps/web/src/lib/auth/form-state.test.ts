import { signUpSchema } from "@marketplace/shared";
import { describe, expect, it } from "vitest";
import { getFieldErrors } from "./form-state";

describe("getFieldErrors", () => {
  it("returns the first message of each invalid field", () => {
    const result = signUpSchema.safeParse({ email: "jana@example.cz", password: "", terms: false });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(getFieldErrors(result.error)).toEqual({
      password: "Vyplňte heslo",
      terms: "Bez souhlasu s podmínkami účet nevytvoříme",
    });
  });
});
