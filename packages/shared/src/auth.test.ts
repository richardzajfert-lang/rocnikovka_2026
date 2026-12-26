import { describe, expect, it } from "vitest";
import { newPasswordSchema, signUpSchema } from "./auth";

const valid = { email: " Jana@Example.CZ ", password: "dlouhe heslo", terms: true };

describe("signUpSchema", () => {
  it("normalizes the e-mail and keeps the password as typed", () => {
    expect(signUpSchema.parse({ ...valid, password: " dlouhe heslo " })).toEqual({
      email: "jana@example.cz",
      password: " dlouhe heslo ",
      terms: true,
    });
  });

  it.each([
    ["an invalid e-mail", { email: "jana@" }],
    ["a missing e-mail", { email: " " }],
    ["a missing consent", { terms: false }],
  ])("refuses %s", (_name, change) => {
    expect(signUpSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

describe("newPasswordSchema", () => {
  it.each([
    ["9 characters", "123456789", false],
    ["10 characters", "1234567890", true],
    ["72 bytes", "a".repeat(72), true],
    ["more than 72 bytes in fewer characters", "ž".repeat(37), false],
  ])("checks %s", (_name, password, expected) => {
    expect(newPasswordSchema.safeParse(password).success).toBe(expected);
  });
});
