const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The database refuses anything else with an error, while a wrong address should be a 404. */
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}
