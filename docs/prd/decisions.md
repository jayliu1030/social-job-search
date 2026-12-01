# Decision Records

| Status | Meaning |
| --- | --- |
| Approved | Decided by the Product Owner |
| Proposed | Recommended by the agent; needs PO confirmation |
| Deferred | Not in this release |

## Approved

| ID | Date | Decision | Source | PRD v0.3 |
| --- | --- | --- | --- | --- |
| ADR-001 | 2026-11-26 | Retain the Browser Extension (Side Panel); no static web app | PRD v0.2 | §4 |
| ADR-002 | 2026-11-26 | `PLATFORM_SAFETY.md` is the authoritative mandatory constraint; the PRD never relaxes it | PO, v0.3 instruction 9 | §0 |
| D-S1 / ADR-003 | 2026-11-26 | Clicking a tag only selects it. The final query is shown before the user explicitly runs the search. Same rule for saved and recent searches. | PO | F01-09, F02-06, F03-07, F04-07…09, F05-05/06 |
| D-S2 / ADR-004 | 2026-11-26 | Reuse only the tab opened and managed by the extension, within the minimum-permission policy. Never overwrite unrelated tabs. Handle closed, stale or repurposed tab IDs safely. | PO | F10 |
| D-02 / ADR-005 | 2026-11-26 | Query order keyword → tag → intent. Dedupe across the whole query, keep original order. Whitespace-delimited exact match, case-insensitive for Latin letters. No Chinese tokenization. | PO | F02 §2.1 |
| D-03 | 2026-11-26 | Keep the open-in-new-tab setting. Default to reusing the extension-managed tab where safe and feasible. | PO | F10-04/05, §13.5 |
| D-A1 | 2026-11-26 | ValidationSession moves to P1. P0 analytics = local counters + user-triggered relevant-post marking. | PO | F09 |
| D-CF | 2026-11-26 | Custom Feed documented as a deferred feasibility investigation; not implemented in this release | PO | POC11, §22 |
| D-M05 | 2026-11-26 | Add M0.5 Safety Remediation before live Threads testing | PO | §17 |

## Proposed (agent recommendations, pending PO confirmation)

These follow from the approved decisions. None relaxes the safety standard.

| ID | Proposal | Rationale | PRD v0.3 |
| --- | --- | --- | --- |
| D-04 | Built-in tags can be hidden and restored, not deleted; custom tags can be deleted | Keeps "restore defaults" simple; avoids losing curated defaults | F03-04, §13.2 |
| D-05 | Saved and recent search rows show the full final query and sort, with their own 搜尋 button; clicking the row body only loads it | Meets D-S1 (query visible before explicit execution) while keeping one click for daily use (UC01) | F04-07…09, F05-05/06 |
| D-06 | Composer and "open original" always open a new tab, never the managed search tab | Keeps search results; avoids navigating a tab the user may be reading | F06-09, F07-06, F10-11 |
| D-07 | Views switch via a top tab bar: 搜尋 / 收藏 / 發文 / 設定; unbuilt views hidden | Closes the v0.2 navigation gap; standard side-panel pattern | §11 |
| D-08 | Tokenizer treats full-width space U+3000 as whitespace; full-width letters are not normalized | Common in Chinese input; normalization deferred (R15) | F02 §2.1 |
| D-09 | Managed tab is released on any page load the extension did not start; uncertainty → new tab | Only permission-free signal available; errs toward opening a tab rather than overwriting | F10-06, F10-09 |
| D-10 | Navigation double-submit window of about 1 second | Prevents accidental double clicks; not presented as a platform rate limit | F02-11 |
| D-11 | Import file size limit 1 MB and per-field length limits | Bounds import validation (SEC07) | F08-07, §13 |
| D-12 | Disable the compose button until full-text preview ships (M0.5), rather than shipping it non-compliant | F-04 remediation without building P1 early | §17 M0.5 |

## Deferred

| ID | Item | Revisit When |
| --- | --- | --- |
| D-CF | Threads Custom Feed as a saved entry point | After M1 live POCs; needs §11 requirement review |
| — | Full-width / NFKC normalization of tokens | If dogfooding shows duplicate-looking queries |
| — | Current-page bookmark via `activeTab` | Only with a separate §7 permission review |
