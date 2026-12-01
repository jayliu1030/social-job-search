/** Local-only preferences (chrome.storage.local). Nothing leaves the browser (SEC09). */

import { DEFAULT_INTENT, MODES, type Mode } from "./presets.js";
import { buildFinalQuery } from "./query.js";

/** Everything needed to rebuild a search. The final query is always recomputed (F04-11). */
export interface SearchSpec {
  mode: Mode;
  keyword: string;
  tag: string;
  intent: string;
  intentEnabled: boolean;
  sortRecent: boolean;
}

export interface SavedSearch extends SearchSpec {
  id: string;
  createdAt: number;
}

export interface HistoryEntry extends SearchSpec {
  searchedAt: number;
}

export interface Prefs {
  mode: Mode;
  recentOnly: boolean;
  intents: Record<Mode, { term: string; enabled: boolean }>;
  savedSearches: SavedSearch[];
  history: HistoryEntry[];
  customTags: Record<Mode, string[]>;
}

const KEY = "prefs.v1";
export const HISTORY_LIMIT = 20;
const MAX_TEXT = 100;

export function defaultPrefs(): Prefs {
  return {
    mode: "job",
    recentOnly: true,
    intents: { job: { term: DEFAULT_INTENT.job, enabled: true }, talent: { term: DEFAULT_INTENT.talent, enabled: true } },
    savedSearches: [],
    history: [],
    customTags: { job: [], talent: [] },
  };
}

export function finalQueryOf(s: SearchSpec): string {
  return buildFinalQuery({ keyword: s.keyword, tag: s.tag, intent: s.intentEnabled ? s.intent : "" });
}

export function specKey(s: SearchSpec): string {
  return `${s.mode}\u0000${finalQueryOf(s)}\u0000${s.sortRecent ? 1 : 0}`;
}

const isMode = (v: unknown): v is Mode => MODES.includes(v as Mode);
const str = (v: unknown): string => (typeof v === "string" ? v.slice(0, MAX_TEXT) : "");

/**
 * Accepts both the v0.1 entry shape `{mode, keyword, tag}` (where `tag` held either the
 * intent term or a chip) and the current shape. Returns null for malformed entries.
 */
function normalizeSpec(raw: unknown, fallbackRecent: boolean): SearchSpec | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!isMode(r.mode)) return null;
  const mode = r.mode;
  if (typeof r.intent === "string") {
    return {
      mode,
      keyword: str(r.keyword),
      tag: str(r.tag),
      intent: str(r.intent),
      intentEnabled: r.intentEnabled !== false,
      sortRecent: typeof r.sortRecent === "boolean" ? r.sortRecent : fallbackRecent,
    };
  }
  // v0.1 legacy entry.
  const legacyTag = str(r.tag);
  const isIntent = legacyTag === DEFAULT_INTENT[mode];
  return {
    mode,
    keyword: str(r.keyword),
    tag: isIntent ? "" : legacyTag,
    intent: DEFAULT_INTENT[mode],
    intentEnabled: true,
    sortRecent: fallbackRecent,
  };
}

export function normalizePrefs(raw: unknown): Prefs {
  const d = defaultPrefs();
  if (!raw || typeof raw !== "object") return d;
  const r = raw as Record<string, unknown>;
  const recentOnly = typeof r.recentOnly === "boolean" ? r.recentOnly : d.recentOnly;

  const intents = { ...d.intents };
  const rawIntents = r.intents as Record<string, { term?: unknown; enabled?: unknown }> | undefined;
  for (const m of MODES) {
    const ri = rawIntents?.[m];
    if (ri) intents[m] = { term: typeof ri.term === "string" ? ri.term.slice(0, 20) : d.intents[m].term, enabled: ri.enabled !== false };
  }

  const saved: SavedSearch[] = [];
  for (const item of Array.isArray(r.savedSearches) ? r.savedSearches : []) {
    const spec = normalizeSpec(item, recentOnly);
    if (!spec) continue;
    const it = item as Record<string, unknown>;
    saved.push({
      ...spec,
      id: typeof it.id === "string" ? it.id : newId(),
      createdAt: typeof it.createdAt === "number" ? it.createdAt : Date.now(),
    });
  }

  const history: HistoryEntry[] = [];
  for (const item of Array.isArray(r.history) ? r.history : []) {
    const spec = normalizeSpec(item, recentOnly);
    if (!spec) continue;
    const at = (item as Record<string, unknown>).searchedAt;
    history.push({ ...spec, searchedAt: typeof at === "number" ? at : 0 });
  }

  const customTags = { job: [] as string[], talent: [] as string[] };
  const rawTags = r.customTags as Record<string, unknown> | undefined;
  for (const m of MODES) {
    const list = rawTags?.[m];
    if (Array.isArray(list)) customTags[m] = list.filter((t): t is string => typeof t === "string").map((t) => t.slice(0, 30));
  }

  return {
    mode: isMode(r.mode) ? r.mode : d.mode,
    recentOnly,
    intents,
    savedSearches: saved,
    history: dedupeHistory(history),
    customTags,
  };
}

function dedupeHistory(list: HistoryEntry[]): HistoryEntry[] {
  const seen = new Set<string>();
  const out: HistoryEntry[] = [];
  for (const h of list) {
    const k = specKey(h);
    if (seen.has(k) || !finalQueryOf(h)) continue;
    seen.add(k);
    out.push(h);
  }
  return out.slice(0, HISTORY_LIMIT);
}

/** Adds an executed search to the top of the history; same mode + final query + sort moves to the top (F05-04). */
export function pushHistory(prefs: Prefs, spec: SearchSpec, at = Date.now()): void {
  prefs.history = dedupeHistory([{ ...spec, searchedAt: at }, ...prefs.history]);
}

export async function loadPrefs(): Promise<Prefs> {
  const raw = (await chrome.storage.local.get(KEY))[KEY];
  return normalizePrefs(raw);
}

export async function savePrefs(prefs: Prefs): Promise<void> {
  await chrome.storage.local.set({ [KEY]: prefs });
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
