import { describe, expect, it } from "vitest";
import { parseStatus, sellerListPath } from "./seller-list";

describe("parseStatus", () => {
  it.each([
    ["cekajici", "pending"],
    ["schvaleni", "approved"],
    ["zamitnuti", "rejected"],
    ["approved", "pending"],
    [undefined, "pending"],
    [["schvaleni", "zamitnuti"], "pending"],
  ])("reads %j as %s", (value, expected) => {
    expect(parseStatus(value)).toBe(expected);
  });
});

describe("sellerListPath", () => {
  it("leaves out default values", () => {
    expect(sellerListPath("pending")).toBe("/admin/prodejci");
    expect(sellerListPath("pending", 2)).toBe("/admin/prodejci?strana=2");
    expect(sellerListPath("rejected", 2)).toBe("/admin/prodejci?stav=zamitnuti&strana=2");
  });
});
