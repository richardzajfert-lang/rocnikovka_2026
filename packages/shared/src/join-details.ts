/** Joins the known parts with a middle dot, e.g. `Praha · 13 výrobků`. */
export function joinDetails(...parts: (string | null)[]): string {
  return parts.filter(Boolean).join(" · ");
}
