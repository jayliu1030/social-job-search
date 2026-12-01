# Safety Requirement Traceability Matrix

| Item | Value |
| --- | --- |
| Standard | `docs/standards/PLATFORM_SAFETY.md` v1.0.0 |
| PRD | `docs/prd/PRD.md` v0.3.0 |
| Code baseline | Audit 2026-11-26 (`docs/audits/2026-11-26-platform-safety-audit.md`) |
| Updated | 2026-11-26 |

**Code status** is the state of the current code before M0.5. Values: PASS (static), FAIL, NOT RUN, N/A (feature not built). Static PASS means the code was reviewed; it does not mean the platform has been verified.

---

## 1. Platform Safety Requirements (§4)

| Std | Requirement (short) | PRD v0.3 | AC | Code status | Finding | Fix in |
| --- | --- | --- | --- | --- | --- | --- |
| PSR01 | Every search is explicitly user-triggered | F01-10, F02-06, F03-07, F04-08/09, F05-06, F10-01 | AC11 | **FAIL**: tag / saved / recent clicks navigate without a confirmed preview | F-03 | M0.5 |
| PSR02 | One user action → one navigation | F02-09, F02-11, F10-12 | AC12 | **FAIL**: no double-submit guard | F-02 | M0.5 |
| PSR03 | No background, scheduled or batch search | F01-10, F10-12, §22 | AC11 | PASS (static) | — | — |
| PSR04 | No auto refresh of results | §7.3, §22 | — | PASS (static) | — | — |
| PSR05 | No auto scroll / load more | §7.3, §22 | — | PASS (static) | — | — |
| PSR06 | No scraping or bulk storage of Threads data | F02-13, F07-10, §7.3 | AC34 | PASS (static) | — | — |
| PSR07 | No cookies, tokens, passwords | §7.3, §12.3 | AC34 | PASS (static) | — | — |
| PSR08 | No undocumented API or request replay | §7.3, §22 | AC34 | PASS (static) | — | — |
| PSR09 | No auto post / comment / like / follow / DM | F06-11 | AC29 | PASS (static) | — | — |
| PSR10 | No bypassing CAPTCHA, verification, limits | §22, UC10 | — | PASS (static) | — | — |
| PSR11 | No automatic retry on failure | F02-12, F10-12 | AC16 | PASS (static); failure fallback missing | F-07 | M0.5 |
| PSR12 | No DOM dependency, no content script | §7.3, §12.3, §22 | AC17 | PASS (static) | — | — |
| PSR13 | Personal data local only | §13.10, NFR03 | AC34 | PASS (static) | — | — |
| PSR14 | Disable / uninstall leaves Threads unaffected | UC10, DOC-07 | AC36 | NOT RUN | — | M0.5 (POC15) |
| PSR15 | Stop on account anomaly | UC10, DOC-07, §15.2 | AC37 | NOT RUN (no README) | — | M0.5 |
| PSR16 | Extension sends no direct Threads requests | §7.3 | AC34 | PASS (static); runtime NOT RUN | — | M0.5 (POC14) |
| PSR17 | No permission expansion or third-party services without approval | §12.3, F10-10, PS-07 | AC17 | **FAIL**: `host_permissions` present | F-01 | M0.5 |
| PSR18 | No multi-account, proxy, IP or UA tricks | §22 | — | PASS (static) | — | — |

## 2. Data & Security (§8)

| Std | Requirement (short) | PRD v0.3 | AC | Code status | Finding | Fix in |
| --- | --- | --- | --- | --- | --- | --- |
| SEC01 | URL parser, HTTPS only | PS-03, F07-11 | AC25 | PASS (host check uses `URL`, https only) | — | — |
| SEC02 | Exact host match | PS-02 | AC25 | PASS (exact list) | — | — |
| SEC03 | Candidate hosts confirmed by POC | §14.2, POC05/09 | — | Partial: list broader than candidates | F-06 | M1 |
| SEC04 | Bookmark path format | PS-03, F07-11 | AC25 | N/A (F07 not built) | — | M3 |
| SEC05 | Reject creds / ports / bad scheme; fixed endpoint + encoded params | PS-01, PS-03, F10-02 | AC25 | PASS for search/compose builders; bookmark N/A | — | M3 |
| SEC06 | Plain-text rendering | §11 | AC33 | PASS (`textContent` only) | — | — |
| SEC07 | Import validation (version, types, enums, lengths, size) | F08-04, F08-07, PS-05, §13 | AC32 | N/A | — | M4 |
| SEC08 | Validate, summarize, confirm before import; no damage on failure | F08-05, F08-06 | AC31, AC32 | N/A | — | M4 |
| SEC09 | `chrome.storage.local` only; no sync / analytics | §13.10 | AC34 | PASS (static) | — | — |
| SEC10 | Count only the extension's own events; manual relevant marks | F09 | AC24 | N/A | — | M2 |
| SEC11 | No Threads content, credentials or DMs stored | F07-10, §13 | AC34 | PASS (static) | — | — |
| SEC12 | No remote code; review deps and CSP | §12.2 | AC34 | PASS (no runtime deps, default CSP) | — | — |
| SEC13 | Clear + export; warn that export has personal data; no upload | F08-02, F08-09, DOC-06 | AC30 | N/A | — | M4 (warning text defined now) |

## 3. Search & Publish Contracts (§6)

| Std | Contract | PRD v0.3 | AC | Code status | Fix in |
| --- | --- | --- | --- | --- | --- |
| §6.1-a | Build the query locally and show the final query before searching | F01-09, F02-05/06 | AC06–AC11 | **FAIL** for tags / saved / recent (F-03) | M0.5 |
| §6.1-b | Default intent 徵才 / 求職, editable or disabled | F02-02…04 | AC06–AC08 | Partial: defaults OK; not editable (G-01) | M0.5 |
| §6.1-c | One search per click; no synonym expansion | F02-09 | AC12 | PASS (per handler); guard missing (F-02) | M0.5 |
| §6.1-d | Candidate search URL | F02 §2.3 | AC18 | Implemented; NOT RUN live | M1 (POC05) |
| §6.1-e | `filter=recent` unverified; fallback to manual sort | F02-07, §15.4 | AC18 | Sent by default, unverified | M0.5 label / M1 POC06 |
| §6.1-f | Prevent accidental double submit; not a rate-limit claim | F02-11 | AC12 | **FAIL** (F-02) | M0.5 |
| §6.1-g | Don't monitor or judge results | F02-13 | — | PASS (static) | — |
| §6.2-a | Candidate web intent | F06 | AC28 | Implemented; NOT RUN live | M4 (POC07) |
| §6.2-b | User confirms pre-filled text; no private data in URL | F06-03, F06-07 | AC28, AC29 | **FAIL** (F-04) | M0.5 (disable) / M4 |
| §6.2-c | Single Topic Tag suggestion; no native-tag assumption | F06-05 | — | Partial: label missing (F-05) | M0.5 |
| §6.2-d | Copy fallback | F06-08 | AC19 (v0.2) → AC28 | Missing | M4 |
| §6.2-e | Final post by user in Threads | F06-11 | AC29 | PASS (static) | — |

## 4. Permissions (§7)

| Permission | Standard | PRD v0.3 | Current manifest | Status |
| --- | --- | --- | --- | --- |
| `sidePanel` | Allowed | Required | Present | PASS |
| `storage` | Allowed | Required | Present | PASS |
| `host_permissions` | Not needed | Remove | **Present** | FAIL → M0.5 |
| `tabs` / `activeTab` | Not requested by default | Not requested | Absent | PASS |
| `content_scripts` / `scripting` | Not needed | Not used | Absent | PASS |
| `cookies` / `debugger` / `<all_urls>` | Prohibited | Prohibited | Absent | PASS |
| `webRequest` / `alarms` | Not needed | Not used | Absent | PASS |

## 5. Safety POC (§9) ↔ PRD POC

| POC-S | PRD POC / AC | Type | Status |
| --- | --- | --- | --- |
| POC-S01 Manifest | POC14, AC17 | Offline | FAIL (F-01) |
| POC-S02 Network | POC14, AC34 | Offline | PASS (static); runtime NOT RUN |
| POC-S03 Background | AC11, code review | Offline | PASS (static) |
| POC-S04 Authentication | AC34 | Offline | PASS (static) |
| POC-S05 Storage | POC08, AC22 | Offline | PASS (static); persistence NOT RUN |
| POC-S06 Navigation | POC12, POC13, AC11–AC15 | Offline + Live | FAIL (F-02, F-03) |
| POC-S07 Latest Sorting | POC06, AC18 | Live (post-G1) | NOT RUN |
| POC-S08 Compose Intent | POC07, AC28 | Live (post-G1) | NOT RUN |
| POC-S09 Graceful Failure | AC16 | Offline | FAIL (F-07) |
| POC-S10 Disable / Uninstall | POC15, AC36 | Offline | NOT RUN |
| POC-S11 Regression | POC01/02, AC01/02 | Offline | Build + 5 tests PASS; safety tests missing (F-08) |
| POC-S12 Policy Review | M0.5 task | Desk review | NOT RUN |
| POC-S13 URL / XSS / Import | AC25, AC32, AC33 | Offline | Partial (host test + no `innerHTML`); import N/A |

## 6. Stop Conditions, Review, Gates (§10, §11, §13)

| Std | PRD v0.3 | Status |
| --- | --- | --- |
| §10 Stop conditions & incident response | UC10, DOC-07, §15.2 | Procedure defined in PRD; README NOT RUN |
| §11 Requirement review | §9.0 summary, §24 step 2 | Summary done for F01–F10; full per-requirement records due before coding each feature |
| §13 G0 Development | — | BLOCKED until M0.5 starts with approved v0.3 (decisions now approved) |
| §13 G1 Before Account Testing | §17 M0.5 exit | BLOCKED: F-01…F-08, F-10, POC-S12 |
| §13 G2 Personal Dogfooding | §17 M1 exit | NOT RUN |
| §13 G3 Public MVP | §23 Phase 3 | NOT RUN |

## 7. Requirement Review Detail — New / Changed P0 Items

| Req | Feasibility | Platform | Account risk | Permissions | Privacy / Security | Maintenance | Fallback | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01-09 Search Preview | High: pure UI | None | None | None | Shows only user input | Low | — | GO |
| F02 §2.1 Query rules | High: string logic, unit-testable | None | None | None | No new data | Low | — | GO |
| F02-07 Latest sort | Unknown param | `filter=recent` unverified | Low (normal navigation) | None | — | Medium (param may change) | Drop param, manual sort | CONDITIONAL GO (POC06) |
| F02-10/12 Failure handling | High | None | Lowers risk (no retry) | None | — | Low | Manual link | GO |
| F02-11 Double-submit guard | High | None | Lowers risk | None | — | Low | — | GO |
| F03-07 Tag selects only | High | None | Lowers risk | None | — | Low | — | GO |
| F04/F05 row 搜尋 button | High | None | Low | None | — | Low | Row loads into form | GO (D-05 pending) |
| F09 counters | High | None | None | storage | Own events only (SEC10) | Low | Clear | GO |
| F10 Managed tab | Medium: tab events without `tabs` permission must be verified | Chrome tab events (POC12); Threads in-app navigation (POC13) | Low | **None added** | Cannot read tab URL (by design) | Medium | Always new tab | CONDITIONAL GO (POC12, POC13) |
