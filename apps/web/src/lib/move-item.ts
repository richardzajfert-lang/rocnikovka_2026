/** Copy of the list with the item at `from` moved to the position `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const moved = items.slice(from, from + 1);
  const rest = items.toSpliced(from, 1);
  return rest.toSpliced(to, 0, ...moved);
}

/**
 * Position of an item dropped into the gap before the item number `gap` (or behind the last one).
 * The gaps are counted while the item is still in its old place.
 */
export function getDropPosition(from: number, gap: number): number {
  return gap > from ? gap - 1 : gap;
}
