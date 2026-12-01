# M0 Baseline Audit & Gap Analysis

> **Updated for PRD v0.3 (2026-11-26).** Sections 1–5 below are the original audit against PRD v0.2, kept for history. Section 0 maps the current code against PRD v0.3 requirement IDs. Safety status is tracked in `safety-traceability.md`.

## 0. PRD v0.3 Delta — Code vs. New / Changed Requirements

Legend: ✅ Implemented · 🟡 Partial · ❌ Missing · ⛔ Non-compliant (must change) · ❓ Needs POC

| v0.3 Req | Code status | Gap / Note | Milestone |
| --- | --- | --- | --- |
| F01-09 Search Preview | 🟡 | Hint shows the query only after typing, and only with keyword or chip; not always visible, not tied to the exact URL | M0.5 |
| F01-10 No navigation on load / mode switch | ✅ | Verified by code review | — |
| F02 §2.1 Query rules (order, dedupe, U+3000) | ⛔ | Chip replaces intent (G-02); no dedupe (G-04); splits nothing | M0.5 |
| F02-03/04 Edit / disable intent | ❌ | G-01 | M0.5 |
| F02-06 Explicit execution only | ⛔ | Chip, saved and recent clicks navigate (F-03) | M0.5 |
| F02-07 Latest sort labelled unverified | 🟡 | Sent by default, no "待驗證" label | M0.5 |
| F02-10 Failure fallback link | ❌ | F-07 | M0.5 |
| F02-11 Double-submit guard | ❌ | F-02 | M0.5 |
| F02-12 No retry | ✅ | — | — |
| F03-07/08 Tag select only, single | ⛔ | Click navigates; single select already | M0.5 |
| F03-03/04/05/10, `both` mode | ❌ | Needs TagPreset storage | M2 |
| F04-02/03/06/10 name, edit, order, usage | ❌ | — | M2 |
| F04-07…09 Row query + own 搜尋 button | ⛔ | Row click navigates; shows query text but no separate button | M0.5 |
| F05-03 20 records | 🟡 | 8 | M2 |
| F05-04 Dedupe key incl. final query + sort | 🟡 | Compares mode + keyword + tag; ignores sort | M2 |
| F05-05/06 Sort badge, row 搜尋 button | ⛔ | Row click navigates | M0.5 |
| F05-07/08 Save as / clear | ❌ | — | M2 |
| F06-03 Full editable preview | ⛔ | Only title field (F-04). Plan: disable compose in M0.5 (D-12) | M0.5 / M4 |
| F06-05 "建議 Tag" label | ❌ | F-05 | M0.5 |
| F06-08/09/10 Copy, new tab, counter | ❌ | Compose currently reuses the active Threads tab | M4 |
| F07, F08 | ❌ | Not started | M3, M4 |
| F09 P0 counters + relevant mark | ❌ | — | M2 |
| F10-01/02 User-triggered, builder-only URLs | ✅ | — | — |
| F10-03 Never navigate unrelated tabs | ⛔ | Reuses the *active* tab when it is Threads (any Threads tab, not extension-created) | M0.5 |
| F10-04…09 Managed tab + release rules + session storage | ❌ | — | M0.5 |
| F10-10 No added permissions | ⛔ | `host_permissions` present (F-01) | M0.5 |
| §12.3 Manifest | ⛔ | Remove `host_permissions` | M0.5 |
| §13.9 Migration v1 → v2 | ❌ | — | M2 |
| §13.5 `openInNewTab` | ✅ | Exists (`prefs.v1`) | — |
| DOC-01…09 README | ❌ | G-15 | M0.5 |
| Tests (NFR07) | 🟡 | 5 URL/preset tests; none for navigation, guard, managed tab, storage, migration | M0.5 / M2 |

---

# (Original) PRD v0.2 — M0 Baseline Audit & Gap Analysis

| Item | Value |
| --- | --- |
| PRD | `docs/prd/PRD.md` v0.2.0 |
| Audit date | 2026-11-26 |
| Build | `npm run build` — Pass |
| Tests | `npm test` — 5 / 5 pass |
| Status legend | ✅ Implemented · 🟡 Partial · ❌ Missing · ❓ Unverified (needs POC) |

---

## 1. Repository Audit

### 1.1 Structure

```text
src/
├── background.ts        # Side panel opens on toolbar click
├── sidepanel.ts         # All UI logic (single module)
└── lib/
    ├── threads.ts       # URL builders + host validation (NFR06)
    ├── presets.ts       # Default tags, intent terms, post templates
    └── storage.ts       # chrome.storage.local wrapper
static/
├── manifest.json        # MV3
├── sidepanel.html / .css
└── icons/
test/threads.test.mjs    # node:test, runs against compiled dist/
scripts/make-icons.mjs
```

Tooling: TypeScript (`tsc`, no bundler), output to `dist/`, loaded unpacked in Chrome.

### 1.2 Manifest Permissions (SEC12)

| Permission | Purpose |
| --- | --- |
| `sidePanel` | Side panel UI |
| `storage` | `chrome.storage.local` |
| host: `https://www.threads.com/*`, `https://www.threads.net/*` | Read the active tab URL only, so a Threads tab can be reused instead of opening a new one. No content script is injected. |

> ⚠️ `host_permissions` conflicts with `docs/standards/PLATFORM_SAFETY.md` §7. See audit finding F-01 in `docs/audits/2026-11-26-platform-safety-audit.md`.

### 1.3 Current Storage Schema

Single key `prefs.v1` in `chrome.storage.local`:

```ts
{
  mode: "job" | "talent",
  recentOnly: boolean,          // default true
  openInNewTab: boolean,        // default false
  savedSearches: { id, mode, keyword, tag, createdAt }[],
  history: { mode, keyword, tag }[],   // max 8
  customTags: { job: string[], talent: string[] }
}
```

Differences from PRD §13 that need a migration:

| Current | PRD target | Note |
| --- | --- | --- |
| `mode: "job"` | `mode: "jobs"` | Enum value rename |
| `tag` | `intentTerm` | Currently, the selected chip *replaces* the intent term (see G-02) |
| Version in key name | `schemaVersion` field | Add the field and keep reading `prefs.v1` |
| `recentOnly` | `sortRecent` | Rename |
| `openInNewTab` | — | Not in PRD; decision needed (D-03) |
| Built-in tags hard-coded in `presets.ts` | `TagPreset[]` in storage | Required for edit / reorder / restore |

### 1.4 Existing Tests

| Test | Covers |
| --- | --- |
| query text joins keyword and tag | `buildQueryText` |
| search URL targets Threads native search | `buildSearchUrl`, `filter=recent`, empty query throws |
| compose URL uses web intent | `buildComposeUrl`, `composePostText` |
| isThreadsUrl only matches https Threads hosts | Host allow-list, look-alike URL rejected |
| every mode has tags and a default tag | Preset sanity check |

Not covered: storage, history dedupe, UI flows.

---

## 2. Requirement Traceability

### F01 — Search Workspace (P0)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F01-01 | ✅ | `manifest.json` `side_panel`; `background.ts` |
| F01-02 | ✅ | Mode tabs (找工作 / 找人才) |
| F01-03 | ✅ | `#search-form` |
| F01-04 | ✅ | `TAG_CATEGORIES` filtered by mode |
| F01-05 | ✅ | 常用搜尋 list |
| F01-06 | ✅ | 最近搜尋 list |
| F01-07 | ✅ | No auth code anywhere |
| F01-08 | 🟡❓ | Navigation uses `chrome.tabs.update` / `create`, so the panel stays open. Not yet verified in a real browser. |

### F02 — Search Integration (P0)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F02-01 | ✅ | Keyword input |
| F02-02 | 🟡 | Intent term (`DEFAULT_TAG`) is added only when no chip is selected. When a chip is selected, the chip replaces the intent term. **G-02** |
| F02-03 | ❌ | Intent term cannot be edited. **G-01** |
| F02-04 | ❌ | Intent term cannot be disabled. **G-01** |
| F02-05 | ✅❓ | `recentOnly` defaults to true. `filter=recent` not yet verified. |
| F02-06 | ✅ | 只看最新 checkbox |
| F02-07 | ✅ | Opens `threads.com/search` |
| F02-08 | ✅ | One URL per click |
| F02-09 | ✅ | Never opens multiple tabs |
| F02-10 | ❌ | No fallback link to native Threads search. **G-03** |
| Rule: no duplicate intent term | ❌ | Typing `PM 徵才` in Jobs mode produces `PM 徵才 徵才`. **G-04** |
| Rule: empty final query not run | ✅ | UI guard, and `buildSearchUrl` throws |
| Rule: URL encoding | ✅ | `URLSearchParams` |

### F03 — Tag Management (P0)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F03-01 | 🟡 | Defaults come from the v0.1 proposal (AI徵才, 軟體徵才, …), not the PRD §F03 list. **G-05** |
| F03-02 | ✅ | Custom tags can be added |
| F03-03 | ❌ | No edit |
| F03-04 | 🟡 | Only custom tags can be deleted, not built-in ones |
| F03-05 | ❌ | No reordering |
| F03-06 | 🟡 | Per mode, but no `both`. Built-ins support both modes; custom tags don't. |
| F03-07 | ✅ | Clicking a chip searches immediately |
| F03-08 | ✅ | `customTags` stored |
| F03-09 | ❌ | No restore-defaults option |

→ Requires the `TagPreset` storage model and a Settings view. **G-06**

### F04 — Saved Searches (P0)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F04-01 | ✅ | ＋ 儲存此搜尋 |
| F04-02 | ❌ | No `name` field; the query text is shown instead |
| F04-03 / 04 | ❌ | No edit |
| F04-05 | ✅ | `mode` saved |
| F04-06 | ❌ | Sort setting is global, not saved per search |
| F04-07 | ✅ | Delete |
| F04-08 | ❌ | No reordering (newest first) |
| F04-09 | ✅ | One-click run |
| F04-10 / 11 | ❌ | No usage count or last-used time |

### F05 — Recent Searches (P0)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F05-01 / 02 | ✅ | `pushHistory` |
| F05-03 | 🟡 | Limit is 8, should be 20 |
| F05-04 | 🟡 | Dedupe ignores the sort setting |
| F05-05 | ✅ | One-click re-run |
| F05-06 | ❌ | No "save as Saved Search" |
| F05-07 | ❌ | No clear |

### F06 — Publish (P1)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| F06-01 / 02 | ✅ | 發布徵才 / 發布求職 |
| F06-03 | ❌ | Only a title field; the body is editable only inside the Threads composer |
| F06-04 | 🟡 | A template is always applied; there is no "no template" option |
| F06-05 | ✅ | Single-tag `<select>` |
| F06-06 | ✅❓ | `/intent/post?text=`, not yet verified |
| F06-07 | ✅ | Never posts automatically |
| F06-08 | ❌ | No copy-text fallback |
| Note: Topic Tag | 🟡 | Currently appends `#tag` to the text. The PRD says not to assume this creates a Topic Tag. Keep it as a hint and verify in POC07. |

### F07 — Bookmarks & Tracking (P1) — ❌ Not started

`isThreadsUrl` (host check) can be reused. The post-path check (SEC04) does not exist yet.

### F08 — Local Data Management (P1) — ❌ Not started

### F09 — Local Usage Analytics (P0) — ❌ Not started

### Security (§14)

| ID | Status | Evidence / Gap |
| --- | --- | --- |
| SEC01 / 02 | ✅ | `isThreadsUrl`: `https:` plus an exact hostname list, with a test against a look-alike URL. The list also includes `threads.com` and `www.threads.net`, which is a superset of the PRD candidates. |
| SEC03 | ✅ | Navigation URLs come only from `buildSearchUrl` / `buildComposeUrl` |
| SEC04 | ❌ | Needed for F07 |
| SEC05 | ✅ | Only `textContent`; no `innerHTML` anywhere |
| SEC06 / 07 | ❌ | Needed for F08 |
| SEC08–11 | ✅ | No cookies, network calls, or content scripts |
| SEC12 | ✅ | See §1.2 |

### Acceptance Criteria Snapshot

| Status | AC |
| --- | --- |
| ✅ Pass now | AC01, AC02, AC04, AC09, AC11, AC20, AC25, AC27, AC28 |
| ❓ Needs manual / POC check | AC03, AC05, AC10, AC15, AC19 |
| ❌ Not yet | AC06 & AC07 (pass only without a selected chip; see G-02), AC08, AC12, AC13, AC14, AC16–18, AC21–24, AC26 |

---

## 3. Gap List

| Gap | Requirement | Description | Milestone |
| --- | --- | --- | --- |
| G-01 | F02-03/04, AC08 | Editable / disable-able intent term per mode | M1 |
| G-02 | F02-02, AC06/07 | Separate the tag chip (keyword) from the intent term: query = keyword + chip + intent | M1 |
| G-03 | F02-10 | "Open Threads search" fallback link | M1 |
| G-04 | Query rules | Don't append the intent term if it is already in the keyword | M1 |
| G-05 | F03-01 | Align default tags with PRD §F03 | M2 |
| G-06 | F03-02…09, AC12 | `TagPreset` storage model plus a Tag Management view | M2 |
| G-07 | F04, AC13 | Saved search name, edit, per-search sort, reorder, usage count, last-used time | M2 |
| G-08 | F05, AC14 | History limit 20, dedupe including sort, save-as, clear | M2 |
| G-09 | F09, AC26 | Daily usage counters, "mark relevant post", validation sessions, 14/30-day summary | M2 |
| G-10 | §13 | Storage migration `prefs.v1` → `schemaVersion: 2` | M2 (with G-06) |
| G-11 | F07, SEC04, AC16–18 | Bookmarks + status + post URL validation | M3 |
| G-12 | F06-03/04/08 | Editable body, optional template, copy fallback | M4 |
| G-13 | F08, SEC06/07, AC21–23 | JSON export / import with validation | M4 |
| G-14 | NFR07 | Tests for storage, migration, history, URL validation | Ongoing |
| G-15 | AC03 | README with install steps | M0 |

---

## 4. POC Status (§15)

| ID | Status | Note |
| --- | --- | --- |
| POC01 | ✅ | Build passes |
| POC02 | ✅ | 5 / 5 tests pass |
| POC03 | ❓ | Extension not yet loaded in Chrome |
| POC04 | ❓ | — |
| POC05 | 🟡 | `threads.com/search?q=前端 徵才&serp_type=default&filter=recent` loaded with page title "搜尋 • Threads". Results not inspected. |
| POC06 | ❓ | `filter=recent` effect not yet confirmed |
| POC07 | ❓ | `/intent/post?text=` not yet tested |
| POC08 | ❓ | — |
| POC09 | ❓ | — |
| POC10 | ❓ | Also evaluate **Threads Custom Feeds** (a user-created feed for a topic or keyword) as a native entry point. See D-01. |

---

## 5. Decisions Needed

| ID | Question | Recommendation |
| --- | --- | --- |
| D-01 | PRD v0.2 dropped the Custom Feed idea from the v0.1 review. Add it to POC10 / F03 as an optional entry point (store a link to the user's own Threads custom feed)? | Add it as a POC item only; decide after verifying |
| D-02 | When a tag chip and a keyword are both set, should the query be `keyword chip intent`? | Yes. Chips act as extra keywords, and the intent term is always appended unless disabled or already present. |
| D-03 | Keep the `openInNewTab` setting (not in PRD)? | Keep it and add it to §13.5 Settings; the cost is low |
| D-04 | Should built-in tags be deletable, or only hidden (`enabled: false`)? | Hide them, with "restore defaults" re-enabling them |

---

## 6. Proposed Next Steps

1. **G-15** README and install steps, so dogfooding can start (AC03).
2. **POC03–09** manual check in Chrome. This needs your go-ahead to use the browser, and some checks need you logged in to Threads.
3. **M1**: G-01 to G-04, with tests. After that, informal daily use can begin.
4. **M2**: G-05 to G-10, then the formal 2-week dogfooding.
