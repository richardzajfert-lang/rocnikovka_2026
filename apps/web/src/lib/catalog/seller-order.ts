const collator = new Intl.Collator("cs");

/** Sorts by name the Czech way (Č after C, Ch after H); the database sorts the English way. */
export function sortByName<T extends { name: string; slug: string }>(sellers: readonly T[]): T[] {
  return sellers.toSorted(
    (a, b) => collator.compare(a.name, b.name) || collator.compare(a.slug, b.slug),
  );
}
