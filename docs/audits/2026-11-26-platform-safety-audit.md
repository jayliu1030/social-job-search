# Platform Safety & Technical Feasibility Audit

| Item | Value |
| --- | --- |
| Standard | `docs/standards/PLATFORM_SAFETY.md` v1.0.0 |
| PRD | `docs/prd/PRD.md` v0.2.0 |
| Date | 2026-11-26 |
| Scope | Static review of source, manifest, dependencies and build output. **No feature changes.** |
| Commit | N/A. The repository is not under git yet (see F-10). |
| Environment | macOS, Node 24.22.3, TypeScript 5.x, Chrome not yet loaded with the extension |
| Method | Code reading plus `grep` for network, DOM-injection, credential, timer and permission APIs. Build and test run. |

Status values follow §9: **PASS / FAIL / BLOCKED / NOT RUN**. Static PASS results apply to the code only. They do not mean the platform has been verified.

---

## 1. Evidence

### 1.1 Build & Tests

```text
npm test  →  build OK, 5 tests, 5 pass, 0 fail
```

### 1.2 Forbidden / Sensitive API Scan (`src/`, `static/`)

Searched for: `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource`, `importScripts`, `eval(`, `new Function`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `cookies`, `webRequest`, `scripting`, `executeScript`, `alarms`, `setInterval`, `setTimeout`, `chrome.identity`, remote `<script src="http…">`.

Result: **no matches** in code. The only hit is a code comment in `src/lib/threads.ts:4`.

### 1.3 Chrome API Surface

| API | Location | Purpose |
| --- | --- | --- |
| `chrome.runtime.onInstalled` | `background.ts:2` | Set side panel behavior once |
| `chrome.sidePanel.setPanelBehavior` | `background.ts:3` | Open panel on toolbar click |
| `chrome.storage.local.get/set` | `lib/storage.ts` | Local preferences |
| `chrome.tabs.query` | `sidepanel.ts:45` | Find the active tab (URL readable only via host permission, see F-01) |
| `chrome.tabs.update` / `create` | `sidepanel.ts:47,49` | Navigation (the only two call sites) |

### 1.4 Navigation Triggers

Every call to `openThreads()` comes from a user event handler:

| Trigger | Handler |
| --- | --- |
| 搜尋 button / Enter | `searchForm` submit |
| Tag chip click | chip `onClick` |
| Saved search item | `listItem` run click |
| Recent search item | `listItem` run click |
| 開啟 Threads 發文 | `compose` click |

The service worker registers only `onInstalled`. There are no timers, alarms, message listeners or startup navigation.

### 1.5 Dependencies

- Runtime: **none**.
- Dev only: `typescript`, `@types/chrome`. Neither ships in `dist/`.
- No remote code, CDN or fonts. Icons are generated locally by `scripts/make-icons.mjs`.
- CSP: the MV3 default, not overridden.

### 1.6 Stored Data

Single key `prefs.v1` in `chrome.storage.local`: mode, sort and new-tab preferences, saved searches, last 8 searches, custom tags. No Threads content, credentials or identifiers are stored. `storage.sync` is not used.

---

## 2. PSR Compliance (§4)

| ID | Status | Notes |
| --- | --- | --- |
| PSR01 | PASS (static) | All navigation comes from click or submit handlers (§1.4) |
| PSR02 | **FAIL** | One navigation per handler call, but no guard against a double-click or double-submit. See F-02. |
| PSR03 | PASS (static) | No background, scheduled or batch logic |
| PSR04 | PASS (static) | No refresh logic |
| PSR05 | PASS (static) | No content script, so no scrolling |
| PSR06 | PASS (static) | No reading of Threads content |
| PSR07 | PASS (static) | No `cookies` / `identity` permission or API |
| PSR08 | PASS (static) | No network APIs |
| PSR09 | PASS (static) | Compose only opens a URL; the user posts in Threads |
| PSR10 | PASS (static) | Nothing interacts with platform protections |
| PSR11 | PASS (static) | No retry logic. A failed navigation is a silent rejected promise; see F-07 for the missing fallback. |
| PSR12 | PASS (static) | No `content_scripts`, no `scripting` |
| PSR13 | PASS (static) | Local storage only |
| PSR14 | NOT RUN | Expected to pass because nothing is injected; needs a manual disable/uninstall check |
| PSR15 | NOT RUN | Process requirement; see §5 |
| PSR16 | PASS (static) | Extension sends no requests itself; runtime check NOT RUN |
| PSR17 | **FAIL** | `host_permissions` goes beyond the §7 allow-list. See F-01. |
| PSR18 | PASS (static) | Not applicable to the architecture |

## 3. Safety POC Status (§9)

| ID | Status | Notes |
| --- | --- | --- |
| POC-S01 Manifest | **FAIL** | F-01 |
| POC-S02 Network | PASS (static) / runtime NOT RUN | DevTools check pending |
| POC-S03 Background | PASS (static) | §1.4 |
| POC-S04 Authentication | PASS (static) | §1.2, §1.6 |
| POC-S05 Storage | PASS (static) | Import not implemented yet, so that part is N/A |
| POC-S06 Navigation | **FAIL** | F-02, F-03 |
| POC-S07 Latest Sorting | NOT RUN | Needs a manual check |
| POC-S08 Compose Intent | NOT RUN | Also F-04 |
| POC-S09 Graceful Failure | **FAIL** | No retry (good), but no manual fallback is offered (F-07) |
| POC-S10 Disable / Uninstall | NOT RUN | — |
| POC-S11 Regression | **FAIL** | Build and 5 tests pass. Safety tests (navigation count, double-submit) don't exist yet (F-08). |
| POC-S12 Policy Review | NOT RUN | §14 sources not yet reviewed |
| POC-S13 URL / XSS / Import | PASS (partial) | Host check has a look-alike URL test. No `innerHTML` anywhere. Import N/A. |

---

## 4. Findings

| ID | Severity | Rule | Finding | Proposed Remediation |
| --- | --- | --- | --- | --- |
| F-01 | **High (blocks G1)** | §7, PSR17, POC-S01 | `manifest.json` declares `host_permissions` for `https://www.threads.com/*` and `https://www.threads.net/*`. §7 says this is not needed for the MVP. Its only use is reading the active tab's URL to decide whether to reuse the tab (`sidepanel.ts:45-49`). It also gives the extension site access to Threads pages, which it never uses. | Remove `host_permissions`. Remember the ID of the tab the extension last opened (`tabs.create` returns it). Navigate that tab with `tabs.update`, which needs no permission, or open a new tab if it was closed. This does not need the `tabs` or `activeTab` permission. |
| F-02 | Medium | PSR02, §6.1 double-submit | No guard against repeated triggers. A rapid double-click on 搜尋 or a saved search runs two navigations, or opens two tabs when 在新分頁開啟 is on. | Lock navigation while one is in progress, and ignore a repeat of the same action within a short window. Add a test with mocked `chrome.tabs` that asserts one navigation per action. This only prevents accidental duplicates; it is not a rate-limit measure. |
| F-03 | Medium | §6.1 show final query before searching | A tag chip click navigates **immediately**, and the final query (keyword + chip + intent) appears only afterwards. The query is also composed incorrectly (gap G-02). | Make a chip click select only. The user then presses 搜尋, with the final query shown above the button. **This conflicts with PRD F03-07 (點擊 Tag 後執行對應關鍵字搜尋); decision needed (D-S1).** |
| F-04 | Medium | §6.2 confirm pre-filled text | 開啟 Threads 發文 sends template text the user hasn't seen in the panel; only the title field is visible. It contains no private data (only the template, the user's title and the tag), so the privacy risk is low, but it doesn't meet the "confirm before handing over" rule. | Show the full text in an editable textarea and open the composer from there. This also covers PRD F06-03 (G-12). Until then, treat compose as NOT RUN for G2. |
| F-05 | Low | §6.2 single Topic Tag | The `#tag` added to the text is plain text. The code makes no claim that it becomes a native Topic Tag. | Label it in the UI as 「建議 Tag，請於 Threads 內確認」. |
| F-06 | Low | SEC02/SEC03 | `THREADS_HOSTS` includes `threads.com` and `www.threads.net` besides the candidate list. The match is exact, so it is safe, but the list is broader than the documented one. | After F-01 the list is used only for future bookmark validation. Narrow it to the hosts POC confirms. |
| F-07 | Low | POC-S09, PRD F02-10 | `openThreads()` has no error handling. On failure nothing happens and no fallback is offered. | Catch the error, show a message, and offer a plain link to `https://www.threads.com/search`. Don't retry. |
| F-08 | Medium | POC-S11, NFR07 | No tests for navigation count, double-submit, storage or history. | Add mocked-`chrome` unit tests together with F-02. |
| F-09 | Info | §9 manual testing, §13 G1 | **Process disclosure:** before this standard existed, the coding agent opened one Threads search URL (`/search?q=前端 徵才&serp_type=default&filter=recent`) in the user's Chrome through browser automation to check that it loads. It was one navigation with no interaction. The page title was 「搜尋 • Threads」 and no warning was seen in the screenshot taken. The session was stopped at the user's request. Under this standard, account testing waits for G1. | No further automated Threads navigation by the agent. After G1, the user runs the manual POC checks. |
| F-10 | Low | §9 evidence (commit) | The repository is not under git, so audit evidence can't be tied to a commit. | Run `git init` and make an initial commit before G1 sign-off. |

---

## 5. Stop Conditions Readiness (§10)

- The MVP can't detect account warnings itself, and by design it doesn't try to (no DOM or response access). Detection is up to the user.
- **Needed before G2:** a one-paragraph "停止與停用" procedure in the README: how to disable the extension at `chrome://extensions`, and what to record (no screenshots of credentials or session data).

## 6. PRD ↔ Standard Conflicts (§2: stop and raise)

| ID | PRD | Standard | Decision needed |
| --- | --- | --- | --- |
| D-S1 | F03-07: clicking a tag runs a search | §6.1: show the final query before searching | Option A: a chip click only selects, and 搜尋 runs the search (recommended). Option B: the chip runs the search but shows a confirmation preview first. |
| D-S2 | §14 Allowed Hosts, plus the current tab-reuse behavior | §7: `host_permissions` not needed | Accept the F-01 remediation (remember the opened tab ID), or always open a new tab |
| D-S3 | F09 Local Analytics (P0) | SEC10: count only the extension's own events | No conflict, but F09 must count only panel actions and manual "relevant post" marks. Record this in the F09 review. |

## 7. Gate Status (§13)

| Gate | Status | Blocking items |
| --- | --- | --- |
| G0 — Development | **BLOCKED** | The existing features were built before this standard. A requirement review (§11 template) for F01–F06 is needed, plus decisions D-S1 and D-S2. |
| G1 — Before Account Testing | **BLOCKED** | F-01, F-02, F-03, F-04 (or disable compose), F-07, F-08, F-10, POC-S12 policy review |
| G2 — Personal Dogfooding | NOT RUN | Depends on G1, then the manual POC-S07, S08 and S10 checks by the user |
| G3 — Public MVP | NOT RUN | — |

## 8. Recommended Order

1. Product Owner decides D-S1 and D-S2 and approves the standard (status is currently *Proposed*).
2. `git init` and baseline commit (F-10).
3. Remediation PR, no new features: F-01, F-02, F-03, F-05, F-07, plus F-08 tests. F-04 either gets a preview or compose is disabled for now.
4. POC-S12 policy review: read the §14 sources and record access date, relevant clauses and product impact.
5. G1 sign-off by the Product Owner.
6. Manual checks by the user (POC-S07, S08, S10, runtime S02), following §10 stop conditions.

## 9. Residual Risk

- Static PASS results don't show that Threads permits this use. Results from one session are not long-term permission (§14).
- `filter=recent`, `/intent/post`, the official domains and Topic Tag navigation all remain unverified.
- Account-level effects can't be measured by the extension, by design.

## 10. Remediation Status (M0.5, v0.2.0, 2026-11-26)

Static evidence only. `npm test` passes 27 of 27 tests, including `test/safety.test.mjs`. No commit can be cited yet (F-10).

| Finding | Status | Evidence |
| --- | --- | --- |
| F-01 | Fixed (static) | `host_permissions` removed. Manifest has exactly `sidePanel` and `storage` (safety test). Tab reuse removed: every search uses `chrome.tabs.create`. No `tabs.query` or `tabs.update` (safety test). |
| F-02 | Fixed (static) | `src/lib/navigation.ts` ignores calls while in flight and the same URL within 1 s (`test/navigation.test.mjs`). |
| F-03 | Fixed (static) | Tag chips, saved rows and recent rows only load conditions. 搜尋 runs the search, with the final query shown in 搜尋預覽. The query builder follows D-02 (`test/query.test.mjs`). |
| F-04 | Resolved by removal | Compose removed from the UI and code (deferred). |
| F-05 | Resolved by removal | No compose. The tag section is labelled 「建議 Tag」. |
| F-06 | Open (Low) | Host list unchanged. It is used only by the navigator guard. Narrow it after POC05/09. |
| F-07 | Fixed (static) | Navigation errors show a message and a static link to `https://www.threads.com/search`. No retry (`test/navigation.test.mjs`). |
| F-08 | Fixed (static) | Tests for the navigator, storage normalization, history, URL, query and manifest/source safety. |
| F-09 | Closed | No further browser interaction with Threads by the agent. |
| F-10 | **Open** | Not a git repository. |

**POC-S12 policy review (2026-11-26, desk review by agent):**
- Meta Terms of Service §3.2 and the Automated Data Collection Terms address automated collection. The extension collects no data and makes no requests to Threads, so these appear not to apply.
- Chrome Web Store program policies appear consistent: single purpose, minimal permissions, local-only data.
- **Gap:** the Threads Supplementary Terms pages (help.instagram.com/769983657850450, threads.com/terms) returned an empty shell to automated fetch and were not read. Not fetched: Instagram ToS and Meta Developer Policies. The PO should read the Threads Supplementary Terms manually before G1.
- Status: **PARTIAL**, not PASS.

**G1:** still needs F-10 and the PO's G1 decision. All other code findings are fixed (static evidence).

## 11. Live Observation by Product Owner (2026-12-01)

The PO loaded `dist/` (v0.2.0) in their own Chrome and ran searches on Threads. The agent did not interact with Threads.

| Item | Result | Note |
| --- | --- | --- |
| Side panel UI loads and renders | Observed working | Screenshot from the PO |
| POC05 `q` + `serp_type=default` | **Observed working (1 sample)** | `threads.com/search?q=徵才&serp_type=default&filter=recent` showed relevant 徵才 posts |
| POC06 `filter=recent` | **Likely working (1 sample)** | Top results were 1 and 5 minutes old. Not yet compared with the default sort. |
| Opens in a new tab, other tabs untouched | Observed | Two Threads search tabs open, other tabs intact |
| Warnings, rate limits or verification prompts | None reported | |

These are single-session observations, not long-term confirmation (§14). Still to do: compare with 最新排序 off, and run the full manual checklist.

## 12. POC-S12 Update — Threads Terms of Use (2026-12-01)

Source: the PO pasted the Threads Terms of Use (Traditional Chinese, last updated 2025-05-28) into the session. The agent reviewed the text; it did not fetch the page.

| Clause | Content (summary) | Product impact |
| --- | --- | --- |
| §3(a)(iv) | Bans bots, crawlers, scrapers or other automated means that access Threads to monitor, extract, copy or collect data, and bans doing the same manually | No conflict. The extension reads no pages and collects no data; it only opens a search URL on the user's click. **Constraint for deferred features:** bookmarks and analytics must stay user-initiated and small-scale, with no bulk storage of Threads content. |
| §3(a)(iii) | Bans circumventing technical or content protections | No conflict |
| §3(a)(ii) | Bans malware | Not applicable |
| §3(a)(i) | Bans using the Threads service for any commercial purpose | Personal job search: no conflict. **Must be reviewed before any public or commercial release (G3).** |
| §3(b) | The Instagram Terms (「您的承諾」) also apply | **NOT RUN.** Not read yet. |

POC-S12 status: Threads Terms reviewed, with no conflict found for personal, click-only use. Still **PARTIAL**: the Instagram Terms 「您的承諾」 section is not read. G1 is the PO's decision.
