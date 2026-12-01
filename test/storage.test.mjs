import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultPrefs, finalQueryOf, normalizePrefs, pushHistory, HISTORY_LIMIT } from "../dist/lib/storage.js";

const spec = (o) => ({ mode: "job", keyword: "", tag: "", intent: "徵才", intentEnabled: true, sortRecent: true, ...o });

test("garbage input → defaults", () => {
  assert.deepEqual(normalizePrefs(undefined), defaultPrefs());
  assert.deepEqual(normalizePrefs("x"), defaultPrefs());
  assert.equal(normalizePrefs({ mode: "evil" }).mode, "job");
});

test("v0.1 legacy entries are normalized without losing data", () => {
  const p = normalizePrefs({
    mode: "talent",
    recentOnly: false,
    openInNewTab: true,
    savedSearches: [
      { id: "a", mode: "job", keyword: "前端", tag: "徵才", createdAt: 1 },
      { id: "b", mode: "job", keyword: "", tag: "遠端工作", createdAt: 2 },
      { mode: "bogus", keyword: "x" },
    ],
    history: [{ mode: "talent", keyword: "PM", tag: "求職", searchedAt: 3 }],
    customTags: { job: ["Rust", 5], talent: [] },
  });
  assert.equal(p.mode, "talent");
  assert.equal(p.savedSearches.length, 2);
  assert.equal(finalQueryOf(p.savedSearches[0]), "前端 徵才");
  assert.equal(p.savedSearches[0].tag, "");
  assert.equal(finalQueryOf(p.savedSearches[1]), "遠端工作 徵才");
  assert.equal(p.savedSearches[1].sortRecent, false);
  assert.equal(finalQueryOf(p.history[0]), "PM 求職");
  assert.deepEqual(p.customTags.job, ["Rust"]);
  assert.equal("openInNewTab" in p, false);
});

test("intent disabled is excluded from final query", () => {
  assert.equal(finalQueryOf(spec({ keyword: "前端", intentEnabled: false })), "前端");
});

test("history dedupes by mode + final query + sort, newest first", () => {
  const p = defaultPrefs();
  pushHistory(p, spec({ keyword: "前端" }), 1);
  pushHistory(p, spec({ keyword: "後端" }), 2);
  pushHistory(p, spec({ keyword: "前端 徵才" }), 3); // same final query as first
  assert.deepEqual(p.history.map((h) => [finalQueryOf(h), h.searchedAt]), [["前端 徵才", 3], ["後端 徵才", 2]]);
  pushHistory(p, spec({ keyword: "後端", sortRecent: false }), 4);
  assert.equal(p.history.length, 3);
});

test("history drops empty queries and caps at limit", () => {
  const p = defaultPrefs();
  pushHistory(p, spec({ intentEnabled: false }), 1);
  assert.equal(p.history.length, 0);
  for (let i = 0; i < HISTORY_LIMIT + 5; i++) pushHistory(p, spec({ keyword: `k${i}` }), i);
  assert.equal(p.history.length, HISTORY_LIMIT);
  assert.equal(p.history[0].keyword, `k${HISTORY_LIMIT + 4}`);
});
