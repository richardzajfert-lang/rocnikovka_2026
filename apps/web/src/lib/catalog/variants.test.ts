import { describe, expect, it } from "vitest";
import { getInitialVariant } from "./variants";

const variants = (...stocks: number[]) => stocks.map((stock, i) => ({ value: `v${i}`, stock }));

describe("getInitialVariant", () => {
  it.each([
    ["the middle one", variants(1, 1, 1), "v1"],
    ["the first in stock when the middle is sold out", variants(0, 0, 0, 2), "v3"],
    ["the middle one when everything is sold out", variants(0, 0, 0), "v1"],
  ])("selects %s", (_name, input, expected) => {
    expect(getInitialVariant(input)?.value).toBe(expected);
  });

  it("has nothing to select without variants", () => {
    expect(getInitialVariant([])).toBeUndefined();
  });
});
