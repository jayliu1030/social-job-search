/**
 * Navigation controller (PRD v0.3 F02-09…12, PLATFORM_SAFETY PSR01/02/11).
 *
 * - Opens a URL only when called from an explicit user action.
 * - At most one navigation per action: ignores calls while one is in flight,
 *   and ignores the same URL again within a short window (accidental double click).
 *   This is not a platform rate limit and makes no claim about Threads limits.
 * - Never retries. On failure it returns an error for the UI to show a manual link.
 * - Refuses any URL that is not an https Threads URL.
 */

import { isThreadsUrl } from "./threads.js";

export type NavResult =
  | { status: "opened" }
  | { status: "ignored"; reason: "in-flight" | "duplicate" }
  | { status: "error"; message: string };

export interface NavigatorOptions {
  /** Window in ms during which the same URL is treated as a duplicate trigger. */
  duplicateWindowMs?: number;
  now?: () => number;
}

export function createNavigator(
  openTab: (url: string) => Promise<unknown>,
  { duplicateWindowMs = 1000, now = () => Date.now() }: NavigatorOptions = {},
) {
  let inFlight = false;
  let last: { url: string; at: number } | null = null;

  return async function navigate(url: string): Promise<NavResult> {
    if (!isThreadsUrl(url)) return { status: "error", message: "Blocked: not a Threads URL" };
    if (inFlight) return { status: "ignored", reason: "in-flight" };
    const t = now();
    if (last && last.url === url && t - last.at < duplicateWindowMs) {
      return { status: "ignored", reason: "duplicate" };
    }
    inFlight = true;
    last = { url, at: t };
    try {
      await openTab(url);
      return { status: "opened" };
    } catch (e) {
      return { status: "error", message: e instanceof Error ? e.message : String(e) };
    } finally {
      inFlight = false;
    }
  };
}
