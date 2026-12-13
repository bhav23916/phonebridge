export function normalizeHttpsOrigin(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) return "";
    return parsed.origin;
  } catch { return ""; }
}

export function isTrustedDashboardOrigin(value: string, configuredOrigins: readonly string[]): boolean {
  if (configuredOrigins.includes(value)) return true;
  try {
    const origin = new URL(value);
    const hostname = origin.hostname.toLowerCase();
    const pagesProjectHost = "phonebridgetest.pages.dev";
    const isThisPagesProject = hostname === pagesProjectHost || hostname.endsWith(`.${pagesProjectHost}`);
    return origin.protocol === "https:"
      && !origin.username
      && !origin.password
      && !origin.port
      && origin.origin === value
      && isThisPagesProject;
  } catch { return false; }
}
