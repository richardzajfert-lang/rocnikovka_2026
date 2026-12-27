import { describe, expect, it } from "vitest";
import { listingPath, parseListing } from "./listing";

describe("parseListing", () => {
  it("reads a search", () => {
    const params = {
      q: "  stříbrný \n prsten ",
      kategorie: "sperky",
      razeni: "nazev",
      strana: "3",
    };
    expect(parseListing(params, { search: true })).toEqual({
      query: "stříbrný prsten",
      category: "sperky",
      sort: "nazev",
      page: 3,
    });
  });

  it("uses defaults for missing and invalid values", () => {
    const params = { q: ["a", "b"], kategorie: "a,b(", razeni: "toString", strana: "-1" };
    const defaults = { category: null, page: 1 };
    expect(parseListing(params, { search: true })).toEqual({
      ...defaults,
      query: "",
      sort: "shoda",
    });
    expect(parseListing({}, { search: false })).toEqual({
      ...defaults,
      query: null,
      sort: "nejnovejsi",
    });
  });

  it("sorts by the match only in a search", () => {
    expect(parseListing({ razeni: "shoda" }, { search: false }).sort).toBe("nejnovejsi");
  });

  it("cuts a long text", () => {
    expect(parseListing({ q: "a".repeat(500) }, { search: true }).query).toHaveLength(100);
    const emoji = parseListing({ q: `a${"😀".repeat(200)}` }, { search: true }).query;
    expect(emoji).toBe(`a${"😀".repeat(99)}`);
  });

  it("leaves out control characters", () => {
    expect(parseListing({ q: "\u0000prsten\u0007 \u0000" }, { search: true }).query).toBe("prsten");
  });
});

describe("listingPath", () => {
  it("leaves out defaults", () => {
    const state = { query: null, category: null, sort: "nejnovejsi", page: 1 } as const;
    expect(listingPath("/vyrobky", state)).toBe("/vyrobky");
  });

  it("can be read back", () => {
    const state = { query: "a&b=č #1", category: "sperky", sort: "cena-asc", page: 2 } as const;
    const url = new URL(listingPath("/hledani", state), "http://localhost");
    expect(parseListing(Object.fromEntries(url.searchParams), { search: true })).toEqual(state);
  });
});
