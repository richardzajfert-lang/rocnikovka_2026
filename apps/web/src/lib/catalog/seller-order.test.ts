import { describe, expect, it } from "vitest";
import { sortByName } from "./seller-order";

const seller = (name: string, slug = "obchod") => ({ name, slug });

describe("sortByName", () => {
  it("follows the Czech alphabet", () => {
    const names = ["Žák", "Zora", "Chalupa", "Čáp", "hlína", "Cibule", "Šípek", "Sova"];
    expect(sortByName(names.map((name) => seller(name))).map(({ name }) => name)).toEqual([
      "Cibule",
      "Čáp",
      "hlína",
      "Chalupa",
      "Sova",
      "Šípek",
      "Zora",
      "Žák",
    ]);
  });

  it("keeps a stable order of sellers with the same name", () => {
    const sorted = sortByName([seller("Dílna", "b-dilna"), seller("Dílna", "a-dilna")]);
    expect(sorted.map(({ slug }) => slug)).toEqual(["a-dilna", "b-dilna"]);
  });
});
