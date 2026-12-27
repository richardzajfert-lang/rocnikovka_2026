import { describe, expect, it } from "vitest";
import { getDropPosition, moveItem } from "./move-item";

describe("moveItem", () => {
  it.each([
    [0, 2, "bca"],
    [2, 0, "cab"],
    [1, 1, "abc"],
    [0, 1, "bac"],
  ])("moves %i to %i", (from, to, expected) => {
    expect(moveItem(["a", "b", "c"], from, to).join("")).toBe(expected);
  });
});

describe("getDropPosition", () => {
  it.each([
    [0, 0, 0],
    [0, 1, 0],
    [0, 3, 2],
    [2, 0, 0],
    [2, 2, 2],
    [2, 3, 2],
  ])("item %i dropped into the gap %i gets the position %i", (from, gap, expected) => {
    expect(getDropPosition(from, gap)).toBe(expected);
  });
});
