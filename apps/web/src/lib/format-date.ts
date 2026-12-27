// Servers usually run in UTC, visitors expect Czech time.
const DATE = new Intl.DateTimeFormat("cs-CZ", { dateStyle: "long", timeZone: "Europe/Prague" });
const DATE_TIME = new Intl.DateTimeFormat("cs-CZ", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Prague",
});

/** E.g. `27. prosince 2026`. */
export function formatDate(value: string): string {
  return DATE.format(new Date(value));
}

/** E.g. `27. prosince 2026 v 9:32`. */
export function formatDateTime(value: string): string {
  return DATE_TIME.format(new Date(value));
}
