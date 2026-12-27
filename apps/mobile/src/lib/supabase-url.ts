/**
 * Address of the database as the phone can reach it. During development both the database and Expo
 * run on the same computer: 127.0.0.1 would be the phone itself, so it is replaced with the address
 * from which the phone loaded the app (`hostUri`, e.g. `192.168.1.20:8081`).
 */
export function getReachableUrl(url: string, hostUri: string | undefined): string {
  const host = hostUri?.match(/^([^:/]+)(?::\d+)?(?:\/|$)/)?.[1];
  const base = url.replace(/\/+$/, "");
  return host ? base.replace(/^(https?:\/\/)(?:127\.0\.0\.1|localhost)(?=:|$)/, `$1${host}`) : base;
}
