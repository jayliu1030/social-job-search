#!/usr/bin/env bash
# SessionStart hook: print the latest session handover so it is injected into context.
# Read-only. Files are named YYYY-MM-DD-session-NN.md, so lexical sort = chronological.
set -euo pipefail
dir="${CLAUDE_PROJECT_DIR:-$(pwd)}/docs/handover"
latest="$(ls -1 "$dir"/*.md 2>/dev/null | sort | tail -n 1 || true)"
if [[ -z "$latest" ]]; then
  echo "[handover] No handover notes found in docs/handover/. Start fresh; write one with /handover before wrapping up."
  exit 0
fi
echo "[handover] Latest session handover: ${latest#${CLAUDE_PROJECT_DIR:-$(pwd)}/}"
echo "[handover] Read it before acting. Write a new one with /handover before the session ends."
echo "-----"
cat "$latest"
