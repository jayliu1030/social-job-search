---
name: handover
description: Write the session handover note to docs/handover/. Use when the user types /handover, says the session is ending or wrapping up, or after finishing a milestone, decision round, or audit, so the next session can pick up where this one stopped.
---

# Write Session Handover

Write a new handover note so the next session can continue without this chat.

## Steps

1. **Find the file name.** List `docs/handover/`. Name the new file `YYYY-MM-DD-session-NN.md`, using today's date and the next number for today (start at `01`). Never overwrite an earlier note. If this session already wrote a note, update that note instead.
2. **Read the previous note** (the newest file) so open items carry forward. Drop items resolved in this session and mark them resolved.
3. **Collect facts, don't guess:**
   - Run `npm test` and record the actual result (or write NOT RUN and the reason).
   - Check `git status` / `git log -1` if the repo is under git; otherwise say so.
   - List the files created or changed this session.
4. **Write the note** using the template below. Keep it short. Link to documents instead of copying them.
5. **Tell the user** the path and the 1–3 most important open items.

## Rules

- Follow `docs/standards/PLATFORM_SAFETY.md` wording: mark anything not checked as **NOT RUN** or **BLOCKED**, never PASS.
- Record decisions with who made them (Product Owner vs. proposal by the agent).
- Record any browser or Threads interaction that happened in the session, even a single page load.
- Use English for structure; keep the user's Traditional Chinese terms where they came from the PRD or standard.
- No credentials, tokens, cookies, or personal contact details in the note.

## Template

```markdown
# Session Handover — YYYY-MM-DD #NN

## 1. Summary
<2–4 sentences: what this session did and where it stopped.>

## 2. Current State
| Item | State |
| --- | --- |
| Build / Tests | <result of npm test, or NOT RUN> |
| Git | <branch @ commit, or not initialised> |
| Gates (PLATFORM_SAFETY §13) | G0 … · G1 … · G2 … · G3 … |

## 3. Changes This Session
| Path | Change |
| --- | --- |

## 4. Decisions
| ID | Decision | By |
| --- | --- | --- |

## 5. Open Decisions (Product Owner)
| ID | Question | Recommendation |
| --- | --- | --- |

## 6. Next Steps (in order)
1. …

## 7. Unverified / Risks
- …

## 8. Notes for the Next Agent
- …
```
