import { describe, expect, it } from "vitest";
import { getReturnPath, signInPath } from "./return-path";

describe("getReturnPath", () => {
  it.each(["/", "/stat-se-prodejcem", "/kategorie/sperky?cena=300-3000"])("keeps %s", (path) => {
    expect(getReturnPath(path)).toBe(path);
  });

  it.each([
    undefined,
    ["/ucet", "/"],
    "",
    "ucet",
    "https://example.com/",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
    "/.//example.com",
    "javascript:alert(1)",
  ])("replaces %j by the account", (value) => {
    expect(getReturnPath(value)).toBe("/ucet");
  });
});

it("encodes the return path", () => {
  expect(signInPath("/ucet?a=1&b=2")).toBe("/prihlaseni?zpet=%2Fucet%3Fa%3D1%26b%3D2");
});
