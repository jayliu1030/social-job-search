# PRD Change Log

## v0.3.0 — 2026-11-26 — Documentation Alignment Release

Aligns the PRD with `docs/standards/PLATFORM_SAFETY.md` v1.0.0 and applies the Product Owner decisions of 2026-11-26. **No application code was changed. No live Threads testing was done.**

Previous version: `docs/prd/PRD-v0.2.md`.

### Safety Conflicts Resolved

| # | Conflict in v0.2 | Resolution in v0.3 | Sections |
| --- | --- | --- | --- |
| C1 | F03-07: tag click runs a search immediately | Tag click only selects; Search Preview always shows the final query; explicit 搜尋 required. Same rule for saved and recent searches. | §4 ADR-003, F01-09/10, F02-06, F03-07, F04-07…09, F05-05/06, AC11 |
| C2 | No permission section; allowed hosts implied tab-URL access | Permission table mirrors §7 (`sidePanel`, `storage` only). `host_permissions` removed in M0.5. New F10 manages tab reuse without added permissions. | §12.3, F10, AC13–15, AC17 |
| C3 | M1 tested URLs on Threads before any safety gate | New M0.5 Safety Remediation before live testing. POC split into Offline (pre-G1) and Live (post-G1, manual by PO). | §15, §17 |
| C4 | Composer opened with text the user had not seen | Full editable text in the panel before opening; no local data in the intent URL; composer always opens in a new tab. | F06-03…11, AC28–29 |
| C5 | Definition of Done had no safety items | Added requirement review, Manifest/Network/Storage check, safety acceptance and gate status. Stop-condition use case and README procedure added. | §24, UC10, DOC-07 |

### Section Changes

| Section | Change |
| --- | --- |
| Header | v0.3.0; links to change log, decisions, traceability |
| §0 (new) | Authority & precedence: safety standard over PRD; unverified URLs are candidates |
| §3 | Baseline confirmed by audits; added E13 (permissions) and E14 (navigation guard); marked non-compliant items |
| §4 | ADR-002…005 added (safety authority, explicit confirmation, managed tab, query rules) |
| §5 | Added principles: Safety Standard First, Explicit Confirmation, Fail-safe |
| §7.3 (new) | Explicit exclusions referencing PSRs |
| §8 | Search Preview added; Saved/Recent rows with their own 搜尋 button; Dashboard remains removed |
| §9.0 (new) | Requirement review summary per feature (feasibility, platform, account risk, permissions, privacy, maintenance, fallback) |
| F01 | Added F01-09 Search Preview, F01-10 no navigation on load or mode switch |
| F02 | Query rules per D-02 (order, whitespace tokens incl. U+3000, whole-query dedupe, Latin case-insensitive, no Chinese tokenization); example table; double-submit guard; no retry; failure fallback link; `filter=recent` marked unverified; `serp_type` flagged for POC |
| F03 | Tag click selects only; single selection; `both` mode; built-in tags hidden instead of deleted (pending D-04) |
| F04 | Name, tag, intent-enabled fields; rows show full final query with own 搜尋 button; row click only loads |
| F05 | Dedupe key = mode + final query + sort; sort badge shown; clear history |
| F06 | Full-text preview; optional template; no local data in URL; copy fallback; new tab; length counter |
| F07 | Open original in new tab; duplicate check normalization; path warning until POC09 |
| F08 | Export privacy warning (text defined); 1 MB import limit; session state excluded |
| F09 | Renamed "Local Usage Counters". P0 = counters + manual relevant-post mark. ValidationSession → P1 |
| F10 (new) | Navigation & Tab Management: managed tab, release rules, fail-safe new tab, no added permissions, known limitation and fallback |
| §10 | Use cases rewritten for explicit confirmation; added UC04 (tag query), UC09 (repurposed tab), UC10 (stop condition) |
| §11 | Layout with Search Preview; top tab bar for views (D-07, pending) |
| §12 | Architecture adds navigation controller, SW tab listeners, `storage.session`; permission table |
| §13 | SearchPreset +tag, +intentEnabled; TagPreset +isDefault; SearchHistory +tag; Settings +openInNewTab, +intentEnabled, schemaVersion 2; DailyUsage P0; ValidationSession P1 +foundNone; session-only state; v1→v2 migration table; field length limits |
| §14 | Uses standard's PSR/SEC IDs (v0.2 SEC01–12 retired); product-specific PS-01…07 |
| §15 | Offline vs Live POC; new POC12 (tab lifecycle), POC13 (in-app navigation), POC14 (manifest/network), POC15 (disable/uninstall); POC11 Custom Feed deferred; decision rules extended |
| §16 | Priorities re-mapped; F10 and remediation P0 in M0.5 |
| §17 | M0 marked done; new M0.5; M1 is live POC after G1 |
| §18 | AC rewritten: AC01–AC37 with milestone column; AC02 now "all tests pass" |
| §19 | NFR05 adds Chrome 116; NFR07 expanded; new README requirements DOC-01…09 |
| §20 | Measurement definitions added (Active Day, Relevant Post, Operation Step, Time to Relevant Post, Search Task) |
| §21 | Added R13 (tab URL not readable), R14 (extra click), R15 (full-width tokens) |
| §22 | Added content scripts, extra permissions, automation, Custom Feed implementation |
| §23 | Gates per phase |
| §24 | Safety items in Definition of Done |

### Removed / Retired

- v0.2 F02-08/F02-09 "每次點擊執行單一搜尋 / 不自動開啟多個搜尋分頁" merged into F02-09.
- v0.2 F04-09 / F05-05 "一鍵執行搜尋 / 一鍵重新搜尋" replaced by row-level explicit 搜尋 button with visible final query.
- v0.2 §14 SEC01–SEC12 IDs (now standard SEC01–SEC13).
- v0.2 POC numbering partially reassigned; see §15 for mapping to POC-S IDs.

---

## v0.2.0 — 2026-11-26

Product form returned to Browser Extension (ADR-001). Incremental development from existing code. See `docs/prd/PRD-v0.2.md`.

## v0.1.0 — 2026-11-26

Local static web app draft. Superseded. See `docs/prd/PRD-v0.1-static-web-app.md`.
