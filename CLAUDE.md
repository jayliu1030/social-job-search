# Threads Job Search

Chrome MV3 side-panel extension that helps people search for jobs and talent on Threads using Threads' own search and composer. There is no backend, no Threads API, and no scraping.

## Session Workflow

1. **Start:** a SessionStart hook loads the latest note from `docs/handover/` into context. Read it before acting. If it didn't load, open the newest file in `docs/handover/` yourself.
2. **Before coding:** read `docs/standards/PLATFORM_SAFETY.md` (mandatory) and `docs/prd/PRD.md`. If the PRD and the standard conflict, stop and ask the Product Owner.
3. **End:** run the `/handover` skill to write a new handover note before wrapping up, after finishing a milestone, or when the user says the session is ending.

## Key Docs

| Path | What |
| --- | --- |
| `docs/prd/PRD.md` | Current PRD (v0.3) |
| `docs/prd/CHANGELOG.md` | PRD version history |
| `docs/prd/decisions.md` | Approved / proposed / deferred decisions |
| `docs/prd/safety-traceability.md` | Safety standard → PRD → code status |
| `docs/prd/gap-analysis.md` | Requirements vs. code, gap list (§0 = v0.3) |
| `docs/standards/PLATFORM_SAFETY.md` | Platform safety rules (mandatory) |
| `docs/audits/` | Safety audits and findings |
| `docs/handover/` | One note per session: `YYYY-MM-DD-session-NN.md` |

## Commands

- `npm run build`: compile TS to `dist/` and copy `static/`
- `npm test`: build, then run `node --test test/*.test.mjs`
- Load `dist/` unpacked at `chrome://extensions` (Developer Mode)

## Rules

- Do not open or automate Threads in the browser. Manual POC checks on Threads are done by the user, after gate G1.
- Do not add permissions, content scripts, network calls, or third-party services without Product Owner approval (PLATFORM_SAFETY §7, PSR17).
- Mark unverified items NOT RUN or BLOCKED, never PASS.
- Keep all Threads URL building in `src/lib/threads.ts`.
- The user writes specs in Traditional Chinese with English terms. Match that in product docs.
