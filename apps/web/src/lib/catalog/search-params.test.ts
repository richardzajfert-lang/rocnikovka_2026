import { DEFAULT_SORT, EMPTY_FILTERS, type CatalogState } from "@marketplace/shared";
import { describe, expect, it } from "vitest";
import { parseCatalogState, toQueryString } from "./search-params";

const allowed = {
  subcategories: ["prsteny"],
  materials: ["stribro", "drevo"],
  sellers: ["atelier-stribro", "drevo-marek"],
};
const parse = (query: string) => parseCatalogState(new URLSearchParams(query), allowed);
const defaults: CatalogState = { filters: EMPTY_FILTERS, sort: DEFAULT_SORT, page: 1 };

describe("parseCatalogState", () => {
  it("uses defaults for an empty URL", () => {
    expect(parse("")).toEqual(defaults);
  });

  it("ignores unknown and malformed values", () => {
    expect(
      parse("typ=x&material=zlato,&prodejce=nikdo&cena=abc&razeni=toString&strana=-1"),
    ).toEqual(defaults);
  });

  it("keeps valid values next to invalid ones and removes duplicates", () => {
    expect(parse("material=drevo,zlato,drevo").filters.materials).toEqual(["drevo"]);
  });

  it.each([
    ["300-3000", { min: 300, max: 3000 }],
    ["3000-300", { min: 300, max: 3000 }],
    ["300-", { min: 300, max: null }],
    ["-3000", { min: null, max: 3000 }],
    ["-", { min: null, max: null }],
  ])("parses price %s", (value, expected) => {
    expect(parse(`cena=${value}`).filters.price).toEqual(expected);
  });
});

describe("toQueryString", () => {
  it("leaves defaults out", () => {
    expect(toQueryString(defaults)).toBe("");
  });

  it("writes a readable URL that parses back to the same state", () => {
    const state: CatalogState = {
      filters: {
        subcategory: "prsteny",
        materials: ["stribro", "drevo"],
        sellers: ["atelier-stribro"],
        price: { min: 300, max: 3000 },
      },
      sort: "cena-asc",
      page: 2,
    };
    const query = toQueryString(state);
    expect(query).toBe(
      "?typ=prsteny&material=stribro,drevo&prodejce=atelier-stribro&cena=300-3000&razeni=cena-asc&strana=2",
    );
    expect(parse(query)).toEqual(state);
  });
});
