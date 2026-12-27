import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime } from "./format-date";

describe("formatDate", () => {
  it("uses Czech time, not UTC", () => {
    expect(formatDate("2026-12-26T23:30:00.123456+00:00")).toBe("27. prosince 2026");
  });
});

describe("formatDateTime", () => {
  it("adds the time", () => {
    expect(formatDateTime("2026-07-01T07:05:00Z")).toMatch(/^1\. července 2026.* 9:05$/);
  });
});
