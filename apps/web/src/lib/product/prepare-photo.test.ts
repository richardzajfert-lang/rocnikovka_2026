import { describe, expect, it } from "vitest";
import { fitInside } from "./prepare-photo";

describe("fitInside", () => {
  it.each([
    [4000, 3000, 2400, 1800],
    [3000, 4000, 1800, 2400],
    [800, 600, 800, 600],
    [2400, 2400, 2400, 2400],
    [10000, 1, 2400, 1],
  ])("%i × %i becomes %i × %i", (width, height, expectedWidth, expectedHeight) => {
    expect(fitInside(width, height, 2400)).toEqual({
      width: expectedWidth,
      height: expectedHeight,
    });
  });
});
