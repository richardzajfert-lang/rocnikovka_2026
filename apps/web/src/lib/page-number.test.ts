import { describe, expect, it } from "vitest";
import { parsePage } from "./page-number";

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
