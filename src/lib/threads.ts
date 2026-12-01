/**
 * Threads URL builders — the only place Threads URLs are created (PRD NFR06, PS-01).
 * The extension only opens these URLs in a new tab on an explicit user action.
 * It never calls any Threads API, reads cookies, or touches page content.
 *
 * Search URL parameters are CANDIDATES until verified by live POC (PRD §15.2):
 *   q, serp_type=default (POC05), filter=recent (POC06).
 */

export const THREADS_ORIGIN = "https://www.threads.com";

/** Manual fallback when navigation fails (PRD F02-10). */
export const THREADS_SEARCH_HOME = `${THREADS_ORIGIN}/search`;

/** Exact-match host allow-list (SEC02). To be narrowed after POC05/POC09. */
export const THREADS_HOSTS = ["www.threads.com", "threads.com", "www.threads.net", "threads.net"];

export function buildSearchUrl(finalQuery: string, recent: boolean): string {
  const q = finalQuery.trim();
  if (!q) throw new Error("Search query is empty");
  const url = new URL("/search", THREADS_ORIGIN);
  url.searchParams.set("q", q);
  url.searchParams.set("serp_type", "default");
  if (recent) url.searchParams.set("filter", "recent");
  return url.toString();
}

/** True only for https URLs on an allowed Threads host with no credentials or custom port (SEC01/02/05). */
export function isThreadsUrl(raw: string | undefined): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      THREADS_HOSTS.includes(u.hostname) &&
      u.username === "" &&
      u.password === "" &&
      u.port === ""
    );
  } catch {
    return false;
  }
}
