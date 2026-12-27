/** Page number inside the list, whatever the address says. */
export function parsePage(value: string | string[] | undefined, pageCount: number): number {
  const page = typeof value === "string" && /^[0-9]{1,6}$/.test(value) ? Number(value) : 1;
  return Math.max(1, Math.min(page, pageCount));
}
