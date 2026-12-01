# Social Job Search

A Chrome side-panel extension for finding jobs and talent on social media. It currently supports Threads only. It searches Threads with Threads' own search. It builds a search query and opens it in a **new tab**. That is all it does with Threads.

- No backend, no Threads API, no scraping, no content scripts, no reading of Threads pages.
- It never reads, reuses, or overwrites your existing tabs.
- It opens a tab only when you click 搜尋. There are no automatic, background, batch, or repeated searches, and no retries.

## Install (local, unpacked)

Requires Node 18+ and Chrome 116+.

```bash
npm install
npm test        # builds to dist/ and runs all tests
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `dist/` folder.
3. Click the extension icon to open the side panel.

**Update:** run `npm run build`, then click ↻ on the extension card in `chrome://extensions` and reopen the side panel.

## Permissions

| Permission | Why |
| --- | --- |
| `sidePanel` | Show the panel |
| `storage` | Save your preferences, saved searches, and recent searches locally |

There are no host permissions. Opening a new tab with `chrome.tabs.create` needs no extra permission.

## Data

Everything is stored in `chrome.storage.local` under the key `prefs.v1`, on this device only. Nothing is uploaded or synced. Removing the extension deletes the data.

## How to use

1. Pick 找工作 or 找人才.
2. Enter keywords, optionally select one 建議 Tag, and set the intent term (預設 徵才 / 求職, can be turned off) and 最新排序.
3. Check 搜尋預覽, then click **在新分頁搜尋 Threads**.
4. 常用搜尋 / 最近搜尋: click the text to load the conditions into the form, or click the row's 搜尋 button to search directly with the query shown.

Final query = keyword → tag → intent term, whitespace-separated, with duplicate words removed. Latin letters are compared case-insensitively. Chinese text is not segmented.

## Stop / disable

- Close the side panel. Nothing runs in the background.
- Turn the extension off or remove it at `chrome://extensions`.
- If Threads shows any warning, rate limit, or verification prompt, stop using the extension and follow `docs/standards/PLATFORM_SAFETY.md` §10.

## Known limitations

- `filter=recent` (最新排序) and `serp_type=default` are **unverified**. Threads may ignore them.
- Tags are plain keywords, not verified Threads Topic Tags.
- Every search opens a new tab, so close tabs you no longer need. Managed-tab reuse is deferred.
- Deferred: posting/compose, bookmarks, analytics, import/export, Custom Feed.

## Development

| Command | What |
| --- | --- |
| `npm run build` | Compile `src/` to `dist/` and copy `static/` |
| `npm test` | Build, then run unit and static safety tests (`test/*.test.mjs`) |

All Threads URLs are built in `src/lib/threads.ts`. Rules: `docs/standards/PLATFORM_SAFETY.md`. Requirements: `docs/prd/PRD.md`.
