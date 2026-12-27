import { describe, expect, it } from "vitest";
import { parsePage, parseStatus, sellerListPath } from "./seller-list";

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

describe("parsePage", () => {
  it.each([
    ["2", 3, 2],
    ["9", 3, 3],
    ["0", 3, 1],
    ["-1", 3, 1],
    ["x", 3, 1],
    [undefined, 3, 1],
    ["2", 0, 1],
  ])("reads %j of %i pages as %i", (value, pageCount, expected) => {
    expect(parsePage(value, pageCount)).toBe(expected);
  });
});

describe("sellerListPath", () => {
  it("leaves out default values", () => {
    expect(sellerListPath("pending")).toBe("/admin/prodejci");
    expect(sellerListPath("pending", 2)).toBe("/admin/prodejci?strana=2");
    expect(sellerListPath("rejected", 2)).toBe("/admin/prodejci?stav=zamitnuti&strana=2");
  });
});
