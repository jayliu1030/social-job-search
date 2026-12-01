# Threads Job Search — Product Requirements Document

| Document Information | Description |
| --- | --- |
| Version | v0.3.0 |
| Status | Approved decisions applied — Documentation Alignment Release |
| Product Stage | Local MVP / Pre-G1 |
| Product Form | Browser Extension (Chrome MV3 Side Panel) |
| Target Browser | Chrome Desktop |
| Initial User | Product Owner |
| Date | 2026-11-26 |
| Document Path | `docs/prd/PRD.md` |
| Previous Version | `docs/prd/PRD-v0.2.md` |
| Change Log | `docs/prd/CHANGELOG.md` |
| Decisions | `docs/prd/decisions.md` |
| Safety Traceability | `docs/prd/safety-traceability.md` |
| Code Traceability | `docs/prd/gap-analysis.md` |

> **v0.3 是文件對齊版本（Documentation Alignment Release）。** 本版只調整需求、資料模型、驗收標準及里程碑，使其符合 `docs/standards/PLATFORM_SAFETY.md`。本版不修改程式碼，不在 G1 核准前以 Product Owner 的 Threads 帳號進行實測。

---

## 0. Authority & Precedence｜規範優先順序

1. 平台正式條款及適用法律。
2. `docs/standards/PLATFORM_SAFETY.md`（Mandatory）。
3. 本 PRD。
4. User Story、Use Case、開發指令。

- 本 PRD 與 `PLATFORM_SAFETY.md` 衝突時，以 `PLATFORM_SAFETY.md` 為準，停止該項實作並提出決策需求，不得放寬安全規範以配合 PRD。
- 本 PRD 中所有 Threads URL、參數及整合方式，在通過對應 POC 前皆視為 **候選（Candidate）**，不得視為已確認的平台能力。
- 安全規範條文以 `PSR` 與 `SEC` 編號引用（見 `PLATFORM_SAFETY.md` §4、§8）。

---

## 1. Product Vision

**Make job searching and recruiting easier on Threads.**

讓所有 Threads 使用者，都能更方便地尋找工作、尋找人才、發布求職及徵才資訊。

本產品不建立另一個人力銀行，而是改善 Threads 既有的求職與徵才操作體驗。

### Short-term Objective

透過本機 Browser Extension，讓產品開發者本人可以應用於真實求職活動，持續辨識使用痛點並改善操作流程。真實帳號使用須在 G1（Before Account Testing）核准後開始。

短期不以商業化、會員數量或職缺資料規模為目標。

---

## 2. Product Background

Threads 已存在大量由企業、招募人員、創業者及求職者發布的自然語言貼文。

目前的主要問題並非缺乏資料，而是：

- 求職及徵才資訊分散。
- 搜尋條件需要反覆輸入。
- 同一職位存在多種名稱。
- 缺乏求職及徵才專用操作入口。
- 缺乏個人化的搜尋管理及後續追蹤工具。

本產品利用 Threads 現有功能，提供一個更有效率的操作工作台。

---

## 3. Current Implementation Baseline

狀態已由 M0 Baseline Audit 及 Platform Safety Audit 確認，詳見：

- `docs/prd/gap-analysis.md`（需求 ↔ 程式碼）
- `docs/audits/2026-11-26-platform-safety-audit.md`（安全稽核，Finding F-01…F-10）

| ID | Existing Feature | Status | Note |
| --- | --- | --- | --- |
| E01 | Side Panel | Implemented | — |
| E02 | Jobs Mode | Implemented | Storage 值為 `job`，須 Migration 為 `jobs` |
| E03 | Talent Mode | Implemented | — |
| E04 | Tag Chips | **Non-compliant** | 點擊即導航，未先顯示最終搜尋詞（F-03） |
| E05 | Keyword Search | Implemented | — |
| E06 | Saved Searches | Partial | 無名稱、編輯、排序、使用次數；點擊即導航 |
| E07 | Recent Searches | Partial | 上限 8 筆；點擊即導航 |
| E08 | Compose Shortcut | **Non-compliant** | 未顯示完整預填內容（F-04） |
| E09 | Query Construction | Partial | Tag 取代 Intent（G-02）；未去重（G-04） |
| E10 | Threads Host Validation | Implemented | 允許清單較 PRD 候選清單寬（F-06） |
| E11 | Extension Build | Passed | — |
| E12 | Automated Tests | 5 / 5 pass | 無導航次數、重複提交、Storage 測試（F-08） |
| E13 | Manifest Permissions | **Non-compliant** | 含 `host_permissions`（F-01） |
| E14 | Navigation Guard | **Missing** | 無重複提交防護（F-02）；失敗無替代流程（F-07） |

Non-compliant 與 Missing 項目於 **M0.5 Safety Remediation** 修正，完成前不得進行真實帳號測試。

### Development Strategy

- 保留現有程式碼，不重新建立專案。
- 以 Gap Analysis 及 Safety Audit 結果進行增量修改。
- 每次修改須維持既有功能及測試正常，並通過對應安全驗收。

---

## 4. Architecture Decision Records

完整決策紀錄見 `docs/prd/decisions.md`。

| ADR | Title | Status |
| --- | --- | --- |
| ADR-001 | Retain Browser Extension（Side Panel） | Accepted |
| ADR-002 | `PLATFORM_SAFETY.md` 為強制約束 | Accepted |
| ADR-003 | Explicit Query Confirmation（D-S1） | Accepted |
| ADR-004 | Extension-managed Tab Reuse without Additional Permissions（D-S2、D-03） | Accepted, POC-dependent |
| ADR-005 | Query Construction Order & Deduplication（D-02） | Accepted |

### ADR-003 — Explicit Query Confirmation

所有會導向 Threads 的操作，在使用者明確按下執行前，必須先顯示最終搜尋詞與排序設定。選擇 Tag、Saved Search 或 Recent Search 只會更新預覽，不會導航。

### ADR-004 — Extension-managed Tab Reuse

- Extension 只重用自己建立並管理的分頁（Managed Tab），不導航任何其他分頁。
- 不新增 `tabs`、`activeTab` 或 `host_permissions`。
- 在目前權限下，Extension **無法讀取** Managed Tab 的網址，因此只能依據不需權限的分頁生命週期事件，判斷該分頁是否仍可安全重用。
- 任何無法確認的情況，一律改開新分頁（Fail-safe = New Tab）。
- 若 POC 顯示生命週期事件不可靠，則預設改為每次開新分頁。

---

## 5. Product Principles

| Principle | Requirement |
| --- | --- |
| Safety Standard First | `PLATFORM_SAFETY.md` 優先於本 PRD |
| Zero Backend | 不建立業務後端服務 |
| Zero Database Server | 不建立獨立資料庫服務 |
| Zero Authentication | 不建立額外登入及會員系統 |
| Zero API Integration | 不直接呼叫 Threads API |
| Zero AI Dependency | 不依賴 AI 或 LLM |
| Local-first | 個人資料保存在 Extension Storage |
| Native Content | Threads 原生貼文及互動方式不變 |
| User-driven | 每次導航皆由使用者明確觸發 |
| Explicit Confirmation | 導航前顯示最終搜尋詞或發文內容 |
| Minimal Permission | 僅使用 `sidePanel`、`storage` |
| Fail-safe | 無法確認安全時採保守行為，不自動重試 |
| Incremental Development | 優先擴充現有功能 |

---

## 6. Target Users

| Persona | Primary Goal | Priority |
| --- | --- | --- |
| Job Seeker | 找到工作機會 | P0 |
| Recruiter | 找到求職者 | P0 |
| Hiring Manager | 發布徵才資訊 | P1 |
| Job Candidate | 發布求職資訊 | P1 |

### Initial Dogfooding User

產品開發者本人。

初始測試搜尋主題：AI Product Manager、AI PM、AI 產品經理、Technical Product Manager、Technical Project Manager、AI Product Builder、Forward Deployed Engineer、AI 新創、遠端工作。

以上僅為預設搜尋條件，不限制未來使用者的產業或職位。

---

## 7. System Boundary

### 7.1 Threads Native Web App

帳號及登入、使用者身分、貼文及 Topic Tag、搜尋結果、發文、留言及私訊、原始內容與社群關係。

### 7.2 Browser Extension

求職與徵才操作面板、搜尋詞組合與預覽、常用搜尋、Tag 管理、最近搜尋、發文輔助、收藏與應徵進度、本機資料管理、本機使用計數、Managed Tab 管理。

### 7.3 Explicit Exclusions

Extension 不讀取 Threads 頁面內容、不注入 Content Script、不讀取 Cookie 或 Token、不直接發送網路請求、不在背景執行任何搜尋或導航（PSR03–PSR08、PSR12、PSR16）。

---

## 8. Information Architecture

```text
Threads Job Search (Side Panel)
│
├── Search  (default view)
│   ├── Mode: Jobs | Talent
│   ├── Keyword
│   ├── Tag Chips (select only)
│   ├── Intent Term (editable / disable)
│   ├── Search Preview  ← final query + sort, always visible
│   ├── [搜尋] (explicit execution)
│   ├── Saved Searches (row: final query + [搜尋])
│   └── Recent Searches (row: final query + [搜尋])
│
├── Bookmarks (P1)
│   └── Status: Interested / Contacted / Applied / Interviewing / Offer / Closed
│
├── Publish (P1)
│   ├── Job Seeking / Recruitment
│   └── Full Text Preview → [開啟 Threads 發文]
│
└── Settings
    ├── Search Preferences (latest sort, open in new tab)
    ├── Tag Management
    ├── Usage Counters
    └── Data Import / Export / Clear
```

取消獨立 Dashboard，Search 為預設首頁。View 切換方式見 §11。

---

## 9. Functional Requirements

### 9.0 Requirement Review Summary

依 `PLATFORM_SAFETY.md` §11，每項功能於開發前評估。完整紀錄見 `docs/prd/safety-traceability.md`。

| Feature | Feasibility | Platform Dependency | Account Risk | Permissions | Privacy | Maintenance | Safe Fallback | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 Search Workspace | High | None | Very low | sidePanel | Local only | Low | — | GO |
| F02 Query & Search | High | Search URL (candidate) | Low | None | Query in URL only | Low (URL builder) | Manual link to Threads search | CONDITIONAL GO (POC05/06) |
| F03 Tag Management | High | None | Very low | storage | Local only | Low | Restore defaults | GO |
| F04 Saved Searches | High | None | Very low | storage | Local only | Low | — | GO |
| F05 Recent Searches | High | None | Very low | storage | Local only | Low | Clear history | GO |
| F06 Publish | High | Web Intent (candidate) | Low | None | User-confirmed text only | Low | Copy text + open Threads | CONDITIONAL GO (POC07) |
| F07 Bookmarks | High | Post URL format (candidate) | Very low | storage | User input only | Low | Accept https Threads URL, flag unverified path | GO (path check POC09) |
| F08 Data Management | High | None | None | storage | Export warning | Low | Validation failure leaves data unchanged | GO |
| F09 Usage Counters | High | None | None | storage | Extension's own events only | Low | Clear counters | GO |
| F10 Navigation & Tab Mgmt | Medium | Tab lifecycle events (POC12/13) | Low | None added | No tab URL access | Medium | Always open new tab | CONDITIONAL GO |

---

### F01 — Search Workspace

**Priority：P0**（Baseline: E01–E03）

| ID | Requirement |
| --- | --- |
| F01-01 | 使用 Chrome Side Panel 提供操作介面 |
| F01-02 | 提供 Jobs / Talent 模式切換 |
| F01-03 | 顯示關鍵字輸入 |
| F01-04 | 顯示對應模式的 Tag Chips |
| F01-05 | 顯示 Saved Searches |
| F01-06 | 顯示 Recent Searches |
| F01-07 | 不要求額外登入 |
| F01-08 | 開啟 Threads 搜尋後，Side Panel 仍可操作 |
| F01-09 | **Search Preview** 常駐顯示最終搜尋詞及排序設定；最終搜尋詞為空白時顯示提示並停用搜尋按鈕 |
| F01-10 | 開啟 Side Panel、切換模式或載入設定時，不得觸發任何導航（PSR01、PSR03） |

---

### F02 — Query Construction & Search

**Priority：P0**

使用 Threads 原生搜尋，不自行建立搜尋引擎。

#### 2.1 Query Construction Rules（D-02）

最終搜尋詞依序由三部分組成：

```text
finalQuery = dedupe( tokens(keyword) + tokens(tag) + tokens(intentTerm) )
```

| Step | Rule |
| --- | --- |
| 1. Tokenize | 以空白字元切割（包含半形空白、Tab 及全形空白 U+3000）。不進行中文斷詞。 |
| 2. Order | 依 Keyword → Tag → Intent Term 的順序串接 Token |
| 3. Deduplicate | 保留第一次出現的 Token，移除後續重複者，保留原始順序與原始大小寫 |
| 4. Compare | Token 完全相同才視為重複；拉丁字母不分大小寫；其他字元（含中文、全形英數）逐字比對 |
| 5. Join | 以單一半形空白串接 |
| 6. Empty | 結果為空白時不得執行搜尋 |
| 7. Encode | 僅由 URL Builder 以 `URLSearchParams` 編碼 |

| Keyword | Tag | Intent | Final Query |
| --- | --- | --- | --- |
| AI PM | — | 徵才 | AI PM 徵才 |
| 產品經理 | — | 徵才 | 產品經理 徵才 |
| AI PM | — | 求職 | AI PM 求職 |
| PM 徵才 | — | 徵才 | PM 徵才 |
| — | 徵才 | 徵才 | 徵才 |
| ai pm | AI | 徵才 | ai pm 徵才 |
| 徵才中 | — | 徵才 | 徵才中 徵才 |
| AI PM | 遠端工作 | （停用） | AI PM 遠端工作 |
| — | — | （停用） | （空白，不可搜尋） |

Jobs / Talent Mode 僅代表搜尋意圖，不保證搜尋結果排除不相關貼文。

#### 2.2 Requirements

| ID | Requirement |
| --- | --- |
| F02-01 | 支援自訂 Keyword |
| F02-02 | Jobs Mode 預設 Intent Term 為「徵才」，Talent Mode 為「求職」 |
| F02-03 | 支援修改 Intent Term（每個 Mode 各自保存預設值） |
| F02-04 | 支援停用 Intent Term |
| F02-05 | 依 §2.1 規則產生最終搜尋詞 |
| F02-06 | 搜尋僅在使用者按下「搜尋」或於 Keyword 欄位按 Enter 時執行，且當下 Search Preview 已顯示最終搜尋詞 |
| F02-07 | 「只看最新」預設開啟，但標示為「待驗證」直到 POC06 通過；POC06 未通過時移除該參數並提示使用者於 Threads 內選擇排序 |
| F02-08 | 使用 Threads 原生搜尋頁面呈現結果 |
| F02-09 | 每次使用者操作最多一次導航；不自動展開同義詞、不批次開啟分頁（PSR02） |
| F02-10 | 導航失敗時顯示錯誤訊息，並提供使用者手動開啟 Threads 搜尋頁的連結（NFR08） |
| F02-11 | 導航進行中忽略重複觸發；同一操作於短時間內（建議 1 秒）重複觸發時忽略（§6.1 防重複提交） |
| F02-12 | 不自動重試失敗的導航（PSR11） |
| F02-13 | 不監測、擷取或判斷搜尋結果（PSR06） |

防重複機制僅用於避免使用者意外重複提交，不代表 Meta 的安全頻率，亦不作為規避平台限制的手段。

#### 2.3 Search URL Contract（Candidate）

```text
https://www.threads.com/search?q={encodedQuery}
```

最新貼文候選參數：

```text
filter=recent
```

目前實作另帶有 `serp_type=default`，其作用未經驗證，列入 POC05 確認是否保留。

所有參數於 POC05、POC06 通過前視為候選。URL 產生邏輯集中於 `src/lib/threads.ts`（NFR06）。

---

### F03 — Tag Management

**Priority：P0**

Tag Chips 為本機搜尋捷徑，不等同於已驗證的 Threads 原生 Topic Tag。

| ID | Requirement |
| --- | --- |
| F03-01 | 提供預設 Tag |
| F03-02 | 支援新增 Tag |
| F03-03 | 支援編輯 Tag |
| F03-04 | 支援刪除自訂 Tag；預設 Tag 以「隱藏」取代刪除（D-04，見 Open Decisions） |
| F03-05 | 支援調整顯示順序 |
| F03-06 | 支援 Jobs / Talent / Both 分類 |
| F03-07 | **點擊 Tag 只會選取或取消選取，並更新 Search Preview，不執行導航**（D-S1） |
| F03-08 | 同一時間最多選取一個 Tag |
| F03-09 | 設定保存於 `chrome.storage.local` |
| F03-10 | 支援恢復預設 Tag |

#### Default Tags

| Category | Suggested Keywords | Mode |
| --- | --- | --- |
| Recruitment | 徵才、招募、徵人 | Jobs |
| Job Seeking | 求職、找工作 | Talent |
| Technology | AI、軟體工程師 | Both |
| Product | 產品經理、專案經理、PM | Both |
| Startup | 新創 | Both |
| Work Type | 遠端工作、兼職、接案 | Both |

選取與 Intent Term 相同的 Tag（例如 Jobs Mode 的「徵才」）時，依 §F02 去重規則只保留一次。預設 Tag 須透過實際使用驗證，不宣稱為 Threads 熱門 Topic。

---

### F04 — Saved Searches

**Priority：P0**

| ID | Requirement |
| --- | --- |
| F04-01 | 將目前的 Keyword、Tag、Intent Term、Mode 及排序保存為常用搜尋 |
| F04-02 | 支援自訂搜尋名稱 |
| F04-03 | 支援修改 Keyword、Tag、Intent Term 及排序 |
| F04-04 | 保存 Mode |
| F04-05 | 刪除常用搜尋 |
| F04-06 | 調整顯示順序 |
| F04-07 | **每列顯示名稱、完整最終搜尋詞及排序標示**，並提供獨立的「搜尋」按鈕 |
| F04-08 | 點擊列本身只會將該條件載入 Search Workspace 並更新預覽，不執行導航 |
| F04-09 | 按下該列「搜尋」按鈕時執行一次搜尋（F02-06、F02-09、F02-11 適用） |
| F04-10 | 保存個別搜尋使用次數及最後使用時間 |
| F04-11 | 最終搜尋詞依目前規則即時計算，不保存舊版計算結果 |

#### Search Variants

同一職位的不同名稱應保存為獨立搜尋條件（例如 AI PM、AI Product Manager、AI 產品經理）。MVP 不自動展開同義詞，不自動執行多組搜尋。

---

### F05 — Recent Searches

**Priority：P0**

| ID | Requirement |
| --- | --- |
| F05-01 | 保存使用者實際執行的搜尋 |
| F05-02 | 依最近搜尋時間排序 |
| F05-03 | 最多保存 20 筆 |
| F05-04 | 以 Mode + 最終搜尋詞 + 排序設定判斷重複；重複時移至最新位置 |
| F05-05 | 每列顯示完整最終搜尋詞及排序標示（例如「最新」） |
| F05-06 | 點擊列本身只載入條件並更新預覽；按下該列「搜尋」按鈕才執行導航 |
| F05-07 | 支援保存為 Saved Search |
| F05-08 | 支援清除搜尋紀錄 |

---

### F06 — Publish

**Priority：P1**

| ID | Requirement |
| --- | --- |
| F06-01 | 提供發布求職入口 |
| F06-02 | 提供發布徵才入口 |
| F06-03 | **於 Side Panel 顯示完整、可編輯的發文內容** |
| F06-04 | 提供選用的發文範本（可選擇不使用範本） |
| F06-05 | 提供單一 Topic Tag 建議，標示為「建議 Tag，請於 Threads 內確認」 |
| F06-06 | 使用者按下「開啟 Threads 發文」時，才以 Web Intent 開啟原生 Composer（POC07） |
| F06-07 | 預填內容僅限發文編輯框中的文字；不得自動帶入收藏備註、應徵狀態、使用紀錄或其他本機資料（§6.2） |
| F06-08 | 提供「複製文字」，作為 Web Intent 不支援時的替代流程 |
| F06-09 | Composer 一律於新分頁開啟，不重用 Managed Search Tab |
| F06-10 | 顯示字數；超過 Threads 字數上限時提示（上限待 POC07 確認） |
| F06-11 | 最終發布由使用者於 Threads 原生介面完成；Extension 不自動送出（PSR09） |

#### Compose Integration（Candidate）

```text
https://www.threads.com/intent/post?text={encodedText}
```

Topic Tag 不假設可透過文字參數建立；`#tag` 僅為文字提示，由使用者在 Threads Composer 中自行確認。

---

### F07 — Bookmarks & Application Tracking

**Priority：P1**

| ID | Requirement |
| --- | --- |
| F07-01 | 手動新增 Threads 貼文連結 |
| F07-02 | 支援自訂收藏名稱 |
| F07-03 | 支援個人備註 |
| F07-04 | 支援修改管理狀態 |
| F07-05 | 支援編輯及刪除收藏 |
| F07-06 | 一鍵開啟 Threads 原文：顯示完整網址，於新分頁開啟，不重用 Managed Search Tab |
| F07-07 | 依狀態篩選收藏 |
| F07-08 | 防止相同貼文重複收藏（比對前移除 Query String 與 Fragment，Hostname 轉小寫） |
| F07-09 | 資料保存於 `chrome.storage.local` |
| F07-10 | 不自動擷取貼文內容（PSR06、SEC11） |
| F07-11 | URL 驗證依 SEC01、SEC02、SEC04、SEC05；路徑格式未經 POC09 確認前，非標準路徑顯示警示但不自動修正網址 |

#### Job Status

| Status | Description |
| --- | --- |
| Interested | 有興趣 |
| Contacted | 已聯繫 |
| Applied | 已應徵 |
| Interviewing | 面試中 |
| Offer | 已取得 Offer |
| Closed | 已結案 |

Talent Mode 收藏可使用 Interested、Contacted、Closed。初期不建立 CRM Pipeline。

---

### F08 — Local Data Management

**Priority：P1**

| ID | Requirement |
| --- | --- |
| F08-01 | 將本機資料匯出為 JSON |
| F08-02 | 匯出前顯示隱私提示（見下方），由使用者確認後才產生檔案 |
| F08-03 | 匯入 JSON 備份 |
| F08-04 | 驗證 Schema Version、欄位型別、Enum、字串長度及資料量（SEC07） |
| F08-05 | 匯入前顯示資料摘要，使用者確認後才覆蓋（SEC08） |
| F08-06 | 驗證失敗時不得修改既有資料 |
| F08-07 | 匯入檔案大小上限 1 MB |
| F08-08 | 支援恢復預設設定 |
| F08-09 | 清除資料前須使用者確認 |
| F08-10 | Session-only 狀態（Managed Tab ID 等）不匯出、不匯入 |

#### Export Privacy Warning（SEC13）

> 匯出檔可能包含您的求職資訊，例如搜尋條件、收藏的貼文連結、個人備註及應徵狀態。檔案僅儲存在您的電腦，Extension 不會上傳。請勿將檔案分享給不信任的對象或上傳至公開位置。

MVP 採完整備份及完整還原，不實作資料合併。

---

### F09 — Local Usage Counters

**Priority：P0**（ValidationSession 移至 P1）

| ID | Requirement | Priority |
| --- | --- | --- |
| F09-01 | 記錄每日是否使用 Extension（以 Side Panel 內的使用者操作判定） | P0 |
| F09-02 | 記錄搜尋執行次數 | P0 |
| F09-03 | 記錄 Jobs / Talent 搜尋次數 | P0 |
| F09-04 | 記錄 Saved Search 使用次數 | P0 |
| F09-05 | 提供「標記找到相關貼文」按鈕，由使用者手動計數（不需輸入網址） | P0 |
| F09-06 | 提供最近 14 天及 30 天使用摘要 | P0 |
| F09-07 | 支援清除使用紀錄 | P0 |
| F09-08 | 使用紀錄包含於 JSON 匯出（F08） | P1 |
| F09-09 | ValidationSession：記錄原生搜尋與 Extension 的比較任務 | P1 |

- 僅記錄 Extension 自身 UI 事件，不監控 Threads 瀏覽行為（SEC10）。
- 相關貼文數量只由使用者手動標記，不根據 Threads 搜尋結果自動判斷。
- 在 ValidationSession（P1）完成前，§20.3 的基準比較以手動紀錄進行。

---

### F10 — Navigation & Tab Management

**Priority：P0**（新增）

#### 10.1 Definitions

| Term | Definition |
| --- | --- |
| Navigation | Extension 呼叫 `chrome.tabs.create` 或 `chrome.tabs.update` 開啟 Threads URL |
| Managed Tab | Extension 為搜尋而建立的分頁；Tab ID 保存於 `chrome.storage.session` |
| Released | Managed Tab 不再可重用的狀態；之後的搜尋開啟新分頁 |

#### 10.2 Requirements

| ID | Requirement |
| --- | --- |
| F10-01 | 導航只能由使用者在 Side Panel 中的明確操作觸發（PSR01） |
| F10-02 | 導航 URL 只能由 URL Builder 產生（SEC05） |
| F10-03 | 不導航任何非 Extension 建立的分頁，包含使用者目前所在的分頁 |
| F10-04 | `openInNewTab = false`（預設）時，若 Managed Tab 可安全重用，則以 `chrome.tabs.update` 導航該分頁；否則建立新分頁並設為新的 Managed Tab |
| F10-05 | `openInNewTab = true` 時，每次搜尋都建立新分頁，且不設為 Managed Tab |
| F10-06 | 下列任一情況，Managed Tab 立即視為 Released：分頁關閉（`tabs.onRemoved`）、分頁被取代（`tabs.onReplaced`）、偵測到非 Extension 發起的頁面載入（`tabs.onUpdated` 出現 `status: "loading"`，且當下沒有 Extension 發起的導航） |
| F10-07 | 重用前以 `chrome.tabs.get` 確認分頁仍存在且位於目前視窗；查詢失敗或不在目前視窗時，視為 Released |
| F10-08 | Managed Tab ID 僅存於 `chrome.storage.session`，瀏覽器重新啟動後自動清除，不匯出 |
| F10-09 | 任何無法確認的情況一律開新分頁（Fail-safe） |
| F10-10 | 不新增 `tabs`、`activeTab`、`host_permissions` 或其他權限以實作分頁重用（§7、PSR17） |
| F10-11 | 發文（F06）及開啟收藏原文（F07）一律開新分頁 |
| F10-12 | 不自動重試、不在背景導航、不批次開啟分頁（PSR02、PSR03、PSR11） |

#### 10.3 Known Limitation

在 `sidePanel` + `storage` 權限下，Extension 可以建立及導航分頁，但**無法讀取分頁網址**，因此無法直接確認 Managed Tab 仍停留在 Threads。F10-06 以「非 Extension 發起的頁面載入」作為保守判斷：

| Scenario | Expected Result |
| --- | --- |
| 使用者在 Managed Tab 改輸入其他網址 | 觸發 loading → Released → 下次搜尋開新分頁 |
| 使用者從 Threads 點擊外部連結 | 觸發 loading → Released |
| 使用者在 Threads 內點擊貼文（Threads 內部導航） | 待 POC13 確認是否觸發 loading；若觸發則 Released（安全方向，只會多開分頁） |
| 使用者重新整理 Threads | 觸發 loading → Released（安全方向） |
| Service Worker 休眠期間發生的事件 | 事件會喚醒 Service Worker；POC12 驗證 |

**Fallback：** 若 POC12 或 POC13 顯示生命週期事件無法可靠判斷，則將 `openInNewTab` 預設改為 `true`，並停用 Managed Tab 重用，直到有安全替代方案。不以擴大權限作為解法。

---

## 10. User Stories & Use Cases

### UC01 — Daily Job Search（Saved Search）

1. 使用者開啟 Extension Side Panel。
2. Saved Searches 顯示「AI Product Manager — AI Product Manager 徵才 · 最新」。
3. 使用者按下該列的「搜尋」。
4. Extension 開啟或重用 Managed Tab，顯示 Threads 原生搜尋結果。
5. 使用者瀏覽相關徵才貼文，找到相關貼文時按「標記相關貼文」。

**Expected Result：** 無須額外登入，執行前已看到完整搜尋詞，一次點擊只產生一次導航。

### UC02 — Search Role Variants

1. 使用者在 AI PM、AI 產品經理、AI Product Manager 三組 Saved Search 間，逐一按下各列「搜尋」。
2. 每次搜尋由使用者獨立發起；Managed Tab 可重用時在同一分頁切換結果。

### UC03 — Find Talent

1. 使用者切換至 Talent Mode。
2. 輸入 Python。
3. Search Preview 顯示「Python 求職」。
4. 使用者按下「搜尋」。
5. 使用者透過 Threads 原生功能聯繫求職者。

### UC04 — Build a Query with a Tag

1. Jobs Mode 下輸入「AI PM」。
2. 點擊 Tag「遠端工作」。Search Preview 更新為「AI PM 遠端工作 徵才」，沒有導航。
3. 使用者確認後按下「搜尋」。

### UC05 — Customize Tags

1. 使用者進入 Settings › Tag Management。
2. 新增 AI Builder，指定 Jobs Mode，調整順序。
3. 返回 Search，點擊新 Tag，Search Preview 更新。

### UC06 — Bookmark a Job（P1）

1. 使用者複製 Threads 貼文連結。
2. 在 Bookmarks 新增名稱、連結及備註，狀態設為 Interested。
3. 後續依進度修改狀態。

### UC07 — Publish Job Seeking Post（P1）

1. 使用者選擇發布求職，於 Side Panel 編輯完整內容。
2. 選擇一個建議 Tag。
3. 按下「開啟 Threads 發文」，於新分頁開啟 Threads Composer；若不支援則複製文字並開啟 Threads。
4. 使用者於 Threads 確認內容及 Topic Tag 後自行發布。

### UC08 — Backup and Restore（P1）

1. 使用者選擇匯出，閱讀隱私提示後確認。
2. 之後匯入備份，Extension 驗證並顯示摘要。
3. 使用者確認覆蓋，資料還原。

### UC09 — Managed Tab Repurposed

1. 使用者在 Managed Tab 改開其他網站。
2. Extension 偵測到非自身發起的頁面載入，將 Managed Tab 標記為 Released。
3. 使用者下次搜尋時，Extension 開啟新分頁，不覆蓋使用者的其他網站。

### UC10 — Stop Condition

1. Threads 顯示異常活動警告、CAPTCHA 或額外驗證。
2. 使用者停止操作，依 README 停用 Extension。
3. 記錄不含憑證的必要資訊，Product Owner 核准後才恢復（`PLATFORM_SAFETY.md` §10）。

### Exception Flow — Threads Not Logged In

Threads 自行顯示原生登入介面。Extension 不讀取 Cookie、不取得 Token、不處理帳號密碼。

---

## 11. UI / UX Requirements

### Main Layout

```text
┌───────────────────────────────┬──────────────────────┐
│                               │ Threads Job Search   │
│                               │ [搜尋][收藏][發文][設定]│
│                               ├──────────────────────┤
│                               │ Jobs | Talent        │
│   Threads Native Web App      │ Keyword [__________] │
│   (Managed Tab or New Tab)    │ Tags  [AI] [PM] [新創]│
│                               │ Intent [徵才] ☑ 啟用  │
│   Original Search Results     │ ┌──────────────────┐ │
│                               │ │將搜尋：AI PM 徵才  │ │
│                               │ │排序：最新（待驗證） │ │
│                               │ └──────────────────┘ │
│                               │ [ 搜尋 ]             │
│                               │                      │
│                               │ 常用搜尋              │
│                               │ AI PM · AI PM 徵才 [搜尋]│
│                               │ 最近搜尋              │
│                               │ [標記相關貼文 +1]      │
└───────────────────────────────┴──────────────────────┘
```

### UI Requirements

- Desktop First，Side Panel 為主要操作介面。
- View 切換使用 Side Panel 頂部的分頁列：搜尋、收藏、發文、設定（D-07，Agent 建議，待 Product Owner 確認）。尚未開發的 View 不顯示。
- Search Preview 常駐顯示，內容與實際送出的搜尋詞完全一致。
- Tag、Saved Search、Recent Search 的選取狀態須清楚可見；選取不會導航。
- 會導航的按鈕使用一致的動作文字（「搜尋」「開啟 Threads 發文」「開啟原文」）。
- 不重新呈現 Threads 原始貼文。
- 所有使用者輸入以純文字呈現（SEC06）。
- 導航失敗時顯示錯誤及手動替代連結，不自動重試。
- MVP 不新增 Dark Mode 設定（現有樣式跟隨系統色彩，不另提供設定）。

---

## 12. Technical Architecture

### 12.1 System Architecture

```text
Chrome Browser
│
├── Threads Native Web App (Managed Tab / New Tab)
│   ├── Native Authentication, Search, Composer, Social Interactions
│
└── Threads Job Search Extension
    ├── Side Panel UI
    │   ├── Query Builder + Search Preview
    │   ├── Tag / Saved / Recent / Bookmarks / Publish / Settings
    │   └── Navigation Controller (guard, single navigation, no retry)
    ├── Service Worker
    │   ├── Side panel behavior
    │   └── Managed Tab lifecycle listeners (onRemoved / onReplaced / onUpdated)
    ├── chrome.storage.local   (preferences, user data, counters)
    └── chrome.storage.session (managed tab state; cleared on restart)
```

### 12.2 Technology Constraints

| Component | Decision |
| --- | --- |
| Runtime | Chrome Extension, Manifest V3 |
| UI | Chrome Side Panel |
| Language / Build | TypeScript + `tsc`（沿用現有） |
| Persistence | `chrome.storage.local`、`chrome.storage.session` |
| Authentication | Threads Native Login |
| Search | Threads Native Search |
| Backend / Database / AI | None |

### 12.3 Permissions（mirrors `PLATFORM_SAFETY.md` §7）

| Permission | v0.3 Decision |
| --- | --- |
| `sidePanel` | Required |
| `storage` | Required |
| `host_permissions` | **Remove**（M0.5，F-01） |
| `tabs`、`activeTab` | Not requested |
| `content_scripts`、`scripting` | Not used |
| `cookies`、`debugger`、`<all_urls>` | Prohibited |
| `webRequest`、`alarms` | Not used |

新增任何權限須依 `PLATFORM_SAFETY.md` §7 記錄需求、必要性、替代方案、資料存取範圍及審核結果，並經 Product Owner 核准。

### 12.4 Repository Management

開發前檢查 Manifest、Service Worker、Storage Module、URL Builder、UI 與 Tests。不得依假設的目錄結構重新建立專案。

---

## 13. Local Data Model

實際欄位命名應優先相容既有程式碼。Schema 變更須設計 Migration。

### 13.1 SearchPreset

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| name | String | 搜尋名稱（最長 60 字） |
| keyword | String | 搜尋關鍵字（最長 100 字） |
| tag | String / Null | 選取的 Tag 搜尋詞 |
| mode | Enum | jobs / talent |
| intentTerm | String | 搜尋意圖（最長 20 字） |
| intentEnabled | Boolean | 是否啟用 Intent Term |
| sortRecent | Boolean | 最新貼文優先 |
| sortOrder | Number | 顯示順序 |
| usageCount | Number | 累計使用次數 |
| lastUsedAt | Datetime / Null | 最後使用時間 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

### 13.2 TagPreset

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| label | String | 顯示名稱 |
| keyword | String | 實際搜尋詞 |
| mode | Enum | jobs / talent / both |
| isDefault | Boolean | 是否為預設 Tag |
| enabled | Boolean | 是否顯示（預設 Tag 以 false 代表隱藏） |
| sortOrder | Number | 顯示順序 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

### 13.3 SearchHistory

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| mode | Enum | jobs / talent |
| keyword | String | 搜尋關鍵字 |
| tag | String / Null | Tag |
| intentTerm | String | 搜尋意圖（停用時為空字串） |
| finalQuery | String | 最終搜尋詞（用於去重及顯示） |
| sortRecent | Boolean | 排序設定 |
| searchedAt | Datetime | 搜尋時間 |

Maximum Records：20。

### 13.4 Bookmark

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| url | String | Threads 貼文 URL（最長 500 字） |
| title | String | 自訂名稱（最長 100 字） |
| note | String | 備註（最長 2,000 字） |
| mode | Enum | jobs / talent |
| status | Enum | 管理狀態 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

### 13.5 Settings

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| schemaVersion | Number | 2 | 資料格式版本 |
| defaultMode | Enum | jobs | 預設模式 |
| jobsIntentTerm | String | 徵才 | Jobs 預設 Intent |
| talentIntentTerm | String | 求職 | Talent 預設 Intent |
| intentEnabled | Boolean | true | 預設啟用 Intent |
| sortRecent | Boolean | true | 預設最新排序（待 POC06） |
| openInNewTab | Boolean | false | true 時每次搜尋開新分頁；false 時重用 Managed Tab（F10） |

### 13.6 DailyUsage（P0）

| Field | Type | Description |
| --- | --- | --- |
| date | String | 使用者本地日期（YYYY-MM-DD） |
| used | Boolean | 當日是否有 Side Panel 操作 |
| searchCount | Number | 搜尋次數 |
| jobsSearchCount | Number | Jobs 搜尋次數 |
| talentSearchCount | Number | Talent 搜尋次數 |
| savedSearchCount | Number | 由 Saved Search 執行的次數 |
| relevantPostCount | Number | 使用者標記的相關貼文數 |

### 13.7 ValidationSession（P1）

| Field | Type | Description |
| --- | --- | --- |
| id | String | 識別碼 |
| method | Enum | native / extension |
| keyword | String | 測試搜尋條件 |
| durationSeconds | Number / Null | 找到第一則相關貼文所需時間 |
| interactionSteps | Number / Null | 操作步驟數 |
| relevantPostCount | Number | 相關貼文數 |
| foundNone | Boolean | 未找到相關貼文 |
| recordedAt | Datetime | 紀錄時間 |

### 13.8 Session-only State（`chrome.storage.session`）

| Field | Type | Description |
| --- | --- | --- |
| managedTabId | Number / Null | Managed Tab ID |
| managedWindowId | Number / Null | Managed Tab 所在視窗 |
| pendingNavigation | Boolean | Extension 發起的導航是否進行中 |
| released | Boolean | Managed Tab 是否已 Released |

不匯出、不匯入，瀏覽器重新啟動後清除。

### 13.9 Migration v1 → v2

| `prefs.v1` | v2 |
| --- | --- |
| `mode: "job"` | `defaultMode: "jobs"`（`talent` 不變） |
| `recentOnly` | `Settings.sortRecent` |
| `openInNewTab` | `Settings.openInNewTab` |
| `savedSearches[].tag`（實為 Intent 或 Tag） | 若等於該 Mode 預設 Intent → `intentTerm`；否則 → `tag` 並使用預設 Intent |
| `savedSearches[]` 無名稱 | `name` = 最終搜尋詞 |
| `history[]`（8 筆） | 轉為 SearchHistory，計算 `finalQuery` |
| `customTags.{job,talent}` | TagPreset（`isDefault: false`） |
| 預設 Tag（硬編碼） | TagPreset（`isDefault: true`），使用 §F03 新清單 |

Migration 失敗時保留原 `prefs.v1`，不刪除舊資料。

### 13.10 Data Persistence Rules

- 使用者資料保存於 `chrome.storage.local`；不使用 `storage.sync` 或外部服務（SEC09）。
- Search History 最多 20 筆；DailyUsage 保留最近 90 天；ValidationSession 最多 100 筆。
- 匯入失敗不得破壞既有資料。
- 解除安裝 Extension 時本機資料將被刪除；README 須提示先匯出備份。

---

## 14. Security & Privacy Requirements

`PLATFORM_SAFETY.md` §4（PSR01–PSR18）及 §8（SEC01–SEC13）全部適用，本節不重複列出。需求對應見 `docs/prd/safety-traceability.md`。

> v0.2 的 SEC01–SEC12 編號與安全規範不同，v0.3 起統一使用安全規範編號。

### 14.1 Product-specific Requirements

| ID | Requirement | Standard Ref |
| --- | --- | --- |
| PS-01 | 所有 Threads URL 由 `src/lib/threads.ts` 產生，UI 不得自行組合網址 | SEC05、NFR06 |
| PS-02 | Allowed Host List 使用精確比對；POC 確認官方網域後，將清單縮減為確認的網域 | SEC02、SEC03 |
| PS-03 | Bookmark URL 須符合 HTTPS、允許網域、無帳密、無非預期 Port；路徑候選為 `/@username/post/{postId}` | SEC04、SEC05 |
| PS-04 | 搜尋與發文 URL 只包含使用者確認過的搜尋詞或發文內容 | §6.1、§6.2 |
| PS-05 | 匯入檔案大小上限 1 MB；各欄位依 §13 長度限制驗證 | SEC07 |
| PS-06 | 匯出前顯示隱私提示 | SEC13 |
| PS-07 | 不新增任何權限以實作功能，除非依 §7 審查核准 | PSR17 |

### 14.2 Allowed Hosts（Candidate）

```text
www.threads.com
threads.net
```

目前程式另允許 `threads.com`、`www.threads.net`。POC05、POC09 確認實際網域與轉址後更新清單及測試。

---

## 15. Technical POC

### 15.1 Offline POC（不使用 Threads 帳號，可於 G1 前執行）

| ID | Validation Item | Expected Result | Safety Ref |
| --- | --- | --- | --- |
| POC01 | Existing Build | Build 成功 | POC-S11 |
| POC02 | Tests | 所有測試通過（含新增安全測試） | POC-S11 |
| POC03 | Side Panel | 可與一般網頁同時呈現 | — |
| POC08 | Storage | 重開瀏覽器後資料仍在；session 狀態被清除 | POC-S05 |
| POC12 | Tab Lifecycle without Permissions | 在非 Threads 網站（例如 `example.com`）驗證：無 `tabs` 權限下 `tabs.get`、`tabs.update`、`onRemoved`、`onReplaced`、`onUpdated(status)` 可正常運作；Service Worker 休眠後事件仍能收到 | POC-S06 |
| POC14 | Manifest & Network Audit | 僅 `sidePanel`、`storage`；Extension 無直接網路請求 | POC-S01、POC-S02 |
| POC15 | Disable / Uninstall | 停用、移除後瀏覽器正常；資料行為符合 README 說明 | POC-S10 |

### 15.2 Live POC（G1 核准後，由 Product Owner 手動執行）

| ID | Validation Item | Expected Result | Safety Ref |
| --- | --- | --- | --- |
| POC04 | Native Session | 沿用既有 Threads 登入 | — |
| POC05 | Keyword Search URL | 搜尋詞正確傳遞；確認官方網域、轉址及 `serp_type` 是否需要 | POC-S06 |
| POC06 | Latest Sorting | 確認 `filter=recent` 實際效果 | POC-S07 |
| POC07 | Web Intent | 確認可預填文字並開啟 Composer；確認字數上限；不自動發布 | POC-S08 |
| POC09 | Bookmark URL | 確認貼文路徑格式及官方網域 | POC-S13 |
| POC10 | Native Topic Tag | 確認是否存在可支援的原生導航方式 | — |
| POC13 | In-app Navigation vs. Tab Events | 觀察 Threads 內部導航是否觸發 `status: "loading"`，評估 Managed Tab 重用體驗 | POC-S06 |

Live POC 只驗證正常使用情境，不以大量請求或故意觸發限制驗證門檻。出現 `PLATFORM_SAFETY.md` §10 任一停止條件時立即停止。

### 15.3 Deferred Feasibility Investigation

| ID | Item | Status |
| --- | --- | --- |
| POC11 | Threads Custom Feed：使用者自行在 Threads 建立的自訂動態能否以穩定連結開啟，並作為本機捷徑保存 | **Deferred**。v0.3 不實作；未來須完成 §11 Requirement Review |

### 15.4 POC Decision Rules

| Result | Decision |
| --- | --- |
| POC06 失敗 | 移除 `filter=recent`；提示使用者於 Threads 內選擇排序 |
| POC07 失敗 | 只提供複製文字與開啟 Threads |
| POC10 失敗 | 維持 Keyword Search |
| POC12 或 POC13 無法可靠判斷 | `openInNewTab` 預設改為 true，停用 Managed Tab 重用 |
| 任何 POC 失敗 | 不得以爬蟲、Backend、未公開 API、Content Script 或擴大權限補救 |

Native Topic Tag 與 Custom Feed 不作為 MVP Release Blocker。

---

## 16. MVP Scope & Priorities

| Feature | Priority | Target Milestone |
| --- | --- | --- |
| Safety Remediation（F-01…F-08） | P0 | M0.5 |
| F10 Navigation & Tab Management | P0 | M0.5 |
| F01 Search Workspace（incl. Search Preview） | P0 | M0.5 |
| F02 Query & Search | P0 | M0.5（規則）/ M1（Live POC） |
| F03 Tag Management | P0 | M2 |
| F04 Saved Searches | P0 | M2 |
| F05 Recent Searches | P0 | M2 |
| F09 Usage Counters（P0 部分） | P0 | M2 |
| F07 Bookmarks & Tracking | P1 | M3 |
| F06 Publish | P1 | M4 |
| F08 Data Management | P1 | M4 |
| F09-09 ValidationSession | P1 | M4 |
| POC11 Custom Feed | Deferred | — |

---

## 17. Development Milestones

### M0 — Baseline Audit ✅

- Repository Audit、Gap Analysis、Platform Safety Audit 已完成（2026-11-26）。

### M0.5 — Safety Remediation（新增，G1 前置）

**不新增產品功能，只修正安全問題及對齊本版規格。**

- `git init` 及 Baseline Commit（F-10）。
- 移除 `host_permissions`；實作 F10 Managed Tab（F-01）。
- 導航防重複提交與單一導航（F-02）。
- Tag、Saved、Recent 改為選取＋預覽＋明確搜尋（F-03）。
- 發文顯示完整內容；完成前停用發文按鈕（F-04）。
- Tag 標示「建議 Tag」（F-05）。
- 導航失敗訊息及手動替代連結（F-07）。
- Query Builder 依 D-02 規則（G-02、G-04）。
- 安全測試：導航次數、重複提交、Query Builder、Managed Tab 狀態、URL 驗證（F-08）。
- README（§19.2）。
- 執行 Offline POC（POC01–03、08、12、14、15）。
- POC-S12 Policy Review：查閱 `PLATFORM_SAFETY.md` §14 來源並記錄日期、條文與影響。
- 完成 F01、F02、F10 的 Requirement Review 紀錄。
- **Exit：Product Owner 核准 G1。**

### M1 — Live Search Validation（G1 後）

- Product Owner 手動執行 Live POC（POC04–07、09、10、13）。
- 依 POC Decision Rules 調整 URL 參數及 Managed Tab 預設。
- **Exit：G2（Personal Dogfooding）核准，開始非正式日常使用。**

### M2 — Search Personalization & Usage Counters

- Tag Management、Saved Search 擴充、Recent Search 20 筆、Schema v2 Migration、Usage Counters。
- 完成後開始正式兩週 Dogfooding。

### M3 — Bookmarks & Tracking

- 收藏、URL 驗證、備註、狀態、重複檢查。

### M4 — Publish & Data Management

- Web Intent（依 POC07 結果）、發文輔助、JSON 匯出匯入、ValidationSession。

### M5 — MVP Review

- 彙整兩週使用紀錄，比較原生搜尋與 Extension，盤點 P0 / P1，決定下一階段範圍。

M3、M4 可於 Dogfooding 期間增量開發；每項功能仍須通過對應安全驗收。

---

## 18. Acceptance Criteria

| ID | Feature | Acceptance Criteria | Milestone |
| --- | --- | --- | --- |
| AC01 | Build | Extension 可正常 Build | M0.5 |
| AC02 | Regression | 所有自動化測試通過 | Every |
| AC03 | Installation | 依 README 可用 Chrome Developer Mode 安裝 | M0.5 |
| AC04 | Authentication | 不需要額外登入 | M1 |
| AC05 | Workspace | Side Panel 可與 Threads 同時呈現 | M1 |
| AC06 | Jobs Query | Jobs Mode 輸入「AI PM」，預覽為「AI PM 徵才」 | M0.5 |
| AC07 | Talent Query | Talent Mode 輸入「AI PM」，預覽為「AI PM 求職」 | M0.5 |
| AC08 | Query Customization | 可修改或停用 Intent Term，預覽即時更新 | M0.5 |
| AC09 | Empty Query | 最終搜尋詞為空白時搜尋按鈕停用 | M0.5 |
| AC10 | Deduplication | 依 §F02 範例表全部產生預期結果 | M0.5 |
| AC11 | Explicit Confirmation | 點擊 Tag、Saved Search 列、Recent Search 列不產生導航（以 mock 驗證導航次數為 0） | M0.5 |
| AC12 | Single Navigation | 每次「搜尋」最多一次導航；1 秒內重複點擊仍為一次 | M0.5 |
| AC13 | No Unrelated Tab | Extension 不導航非自身建立的分頁 | M0.5 |
| AC14 | Managed Tab Lifecycle | 分頁關閉、被取代、或出現非 Extension 發起的載入後，下一次搜尋開新分頁 | M0.5 |
| AC15 | Open in New Tab | `openInNewTab = true` 時每次搜尋開新分頁 | M0.5 |
| AC16 | Navigation Failure | 導航失敗顯示錯誤及手動替代連結，且不自動重試 | M0.5 |
| AC17 | Permissions | Manifest 僅含 `sidePanel`、`storage` | M0.5 |
| AC18 | Sorting | 最新排序有效，或已移除參數並提供手動排序提示 | M1 |
| AC19 | Tag Management | 可新增、編輯、刪除（自訂）、隱藏（預設）、排序、恢復預設 Tag | M2 |
| AC20 | Saved Searches | 可新增、修改、刪除、排序；列上顯示完整最終搜尋詞 | M2 |
| AC21 | Recent Searches | 去重且最多 20 筆，顯示排序標示，可清除 | M2 |
| AC22 | Persistence | 重開瀏覽器後資料保留 | M2 |
| AC23 | Migration | `prefs.v1` 資料可轉換為 v2；失敗時原資料保留 | M2 |
| AC24 | Usage Counters | 搜尋及手動標記正確累計；14／30 天摘要正確 | M2 |
| AC25 | Bookmark | 可新增有效 Threads 貼文連結；非允許網域被拒絕 | M3 |
| AC26 | Duplicate Bookmark | 同一貼文（忽略 Query 與 Fragment）不重複建立 | M3 |
| AC27 | Tracking | 可修改收藏狀態及備註 | M3 |
| AC28 | Publish Preview | 開啟 Composer 前 Side Panel 顯示完整可編輯內容 | M4 |
| AC29 | Publish Safety | 不自動發布；預填內容不含收藏、備註或使用紀錄 | M4 |
| AC30 | Export | 匯出前顯示隱私提示；可匯出完整備份 | M4 |
| AC31 | Import | 有效 JSON 經確認後還原 | M4 |
| AC32 | Invalid Import | 無效 JSON、未知版本或超過 1 MB 不修改原有資料 | M4 |
| AC33 | XSS | 使用者輸入以純文字呈現 | Every |
| AC34 | Privacy | 無使用者資料傳送至外部服務；Extension 無直接網路請求 | Every |
| AC35 | Independence | 不依賴自建 Backend、DB 或 AI API | Every |
| AC36 | Disable / Uninstall | 停用或移除後 Threads 正常使用 | M0.5 |
| AC37 | README | README 包含 §19.2 全部項目 | M0.5 |

---

## 19. Non-Functional & Documentation Requirements

### 19.1 Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR01 | Performance | 本機操作不依賴額外網路服務 |
| NFR02 | Reliability | 導航失敗不影響本機資料 |
| NFR03 | Privacy | 使用紀錄保存在本機 |
| NFR04 | Security | 遵守 `PLATFORM_SAFETY.md` |
| NFR05 | Compatibility | 優先支援 Chrome Desktop；最低版本 116（Side Panel API） |
| NFR06 | Maintainability | Threads URL 邏輯集中於 `src/lib/threads.ts` |
| NFR07 | Testability | Query Builder、Navigation Controller、Managed Tab 狀態、Storage、Migration、URL 驗證皆可用 mock 測試 |
| NFR08 | Recoverability | 支援匯出及還原；導航失敗提供手動替代連結 |
| NFR09 | Regression | 不破壞既有功能 |
| NFR10 | Cost | 不產生自建伺服器營運支出 |

### 19.2 README Requirements（DOC）

| ID | README 必須包含 |
| --- | --- |
| DOC-01 | 產品用途與不做的事（無爬蟲、無自動發文、無後端） |
| DOC-02 | 安裝：`npm install`、`npm run build`、於 `chrome://extensions` 載入 `dist/` |
| DOC-03 | 更新：重新 Build 後於 `chrome://extensions` 重新載入 |
| DOC-04 | 權限說明：`sidePanel`、`storage` 各自用途 |
| DOC-05 | 資料位置：`chrome.storage.local`；解除安裝會刪除資料，請先匯出 |
| DOC-06 | 匯出檔隱私提示（同 F08） |
| DOC-07 | 停止與停用流程：出現 `PLATFORM_SAFETY.md` §10 停止條件時如何停用 Extension，以及應記錄的資訊（不含截圖中的憑證） |
| DOC-08 | 已知限制：Managed Tab 判斷方式、待驗證的 URL 參數 |
| DOC-09 | 測試：`npm test` |

---

## 20. Product Validation

### 20.1 Dogfooding Objective

驗證 Extension 是否比直接使用 Threads 更方便。驗證工具本身，而非求職者的市場競爭力。不以應徵成功率、面試率及 Offer 數量作為 MVP 核心 KPI。

### 20.2 Measurement Definitions

| Term | Definition |
| --- | --- |
| Active Day | 當日至少執行一次搜尋或一次 Side Panel 操作 |
| Relevant Post | 搜尋結果中，職缺或人才仍在開放中、且符合當次搜尋主題的貼文，由使用者判斷並手動標記 |
| Operation Step | 從開始搜尋任務到看到搜尋結果之間，使用者的每一次點擊、按鍵送出或欄位輸入（一次連續輸入算一步） |
| Time to Relevant Post | 從開始搜尋任務到標記第一則相關貼文的秒數 |
| Search Task | 針對一組預先定義的搜尋主題，找到第一則相關貼文或確認找不到 |

### 20.3 Validation Metrics

| Metric | Measurement | Target |
| --- | --- | --- |
| Active Days | 每週 Active Day 數 | 至少 4 天 |
| Observation Period | 正式使用期間 | 連續 2 週 |
| Search Efficiency | 與原生搜尋相比的 Operation Step 中位數 | 減少至少 30% |
| Time to Relevant Post | 中位數 | 改善至少 20% |
| Relevant Posts | 每週手動標記數 | 至少 5 則 |
| Saved Search Usage | 每週由 Saved Search 執行的次數 | 至少 5 次 |
| Data Persistence | 本機資料 | 無非預期遺失 |
| Critical Defects | 影響主要操作或違反安全規範的缺陷 | 0 |

門檻為初始建議，須在正式測試開始前由 Product Owner 確認。

### 20.4 Baseline Comparison

- 同一組搜尋主題，原生 Threads 搜尋與 Extension 各至少 10 次 Search Task。
- 記錄 Operation Step、Time to Relevant Post、是否找到相關貼文、是否需重新輸入搜尋條件。
- 記錄找不到相關貼文的情況，避免只比較成功案例。
- ValidationSession（P1）完成前以手動紀錄進行。
- 樣本數小，結果作為方向性判斷，而非統計結論。

### 20.5 MVP Exit Criteria

- 所有 P0 功能通過 Acceptance Criteria 及對應安全驗收。
- P1 功能完成，或有明確核准的延後決策。
- 連續兩週達到最低使用頻率。
- 有原生搜尋與 Extension 的比較紀錄。
- 搜尋效率達到設定門檻。
- 無 Critical Defect，無未處理的帳號異常。
- 已辨識下一階段值得改善的痛點。

若效率改善不明顯，優先調整操作流程，而非增加 AI 或後端架構。

---

## 21. Risks & Open Issues

| ID | Risk | Mitigation |
| --- | --- | --- |
| R01 | Threads 搜尋 URL 改變 | 集中管理 URL Builder；導航失敗提供手動替代 |
| R02 | 最新排序參數無效 | POC06；失敗時移除並提示手動排序 |
| R03 | Web Intent 不支援 | 複製文字及開啟 Threads |
| R04 | 搜尋意圖無法準確區分貼文 | 可修改或停用 Intent |
| R05 | 解除安裝造成資料遺失 | JSON 匯出；README 提示 |
| R06 | 原生功能已足夠 | 效率比較驗證差異化 |
| R07 | Threads 平台政策限制 | 遵守安全規範；Policy Review（POC-S12） |
| R08 | Topic Tag 原生搜尋不明確 | 維持 Keyword Search |
| R09 | Schema 修改造成舊資料問題 | Schema Version 與 Migration；失敗保留原資料 |
| R10 | 搜尋結果不足 | 多組獨立 Saved Search |
| R11 | 指標受求職市場影響 | 採操作效率指標 |
| R12 | 程式碼與 PRD 不一致 | Gap Analysis 持續更新 |
| R13 | 無權限下無法確認 Managed Tab 仍為 Threads | 保守 Release 規則；POC12/13；失敗時預設開新分頁 |
| R14 | 明確確認增加一次點擊，降低效率 | Saved / Recent 列直接提供「搜尋」按鈕，完整搜尋詞顯示於列上 |
| R15 | 全形英數與半形視為不同 Token | 已知限制；如造成困擾再評估正規化（Open Issue） |

---

## 22. Out of Scope

- Backend Server、Database Server、獨立會員系統、OAuth。
- Threads API Integration、Internal API、Scraper。
- Content Script、DOM 讀取或修改。
- `tabs`、`activeTab`、`host_permissions` 等額外權限。
- 自動化搜尋、背景搜尋、批次導航、自動重試。
- 自動化貼文擷取、自動發文、留言、私訊。
- AI 職缺分類、AI 人才媒合、Vector Database。
- 結構化職缺資料庫、跨裝置同步、Mobile App、付費機制。
- Threads Custom Feed 實作（列為 Deferred Feasibility Investigation）。

---

## 23. Product Roadmap

| Phase | Objective | Product Form | Gate |
| --- | --- | --- | --- |
| Phase 0 | 安全修正及 Offline POC | Local Extension | G1 |
| Phase 1 | 本人真實求職使用 | Local Extension | G2 |
| Phase 2 | 改善搜尋、發布及管理效率 | Enhanced Extension | G2 |
| Phase 3 | 驗證其他使用者需求 | Limited User Testing | G3 |
| Phase 4 | 視需求正式發布 | Public Extension | G3 |

不預先承諾開發 Backend、AI Service 或獨立求職網站。

---

## 24. Definition of Done

每項開發任務完成前，必須：

1. 確認對應 PRD Requirement ID。
2. 完成 `PLATFORM_SAFETY.md` §11 Requirement Review，決策為 GO 或已滿足 CONDITIONAL GO 條件。
3. 檢查既有程式碼、資料模型、權限及請求流程。
4. 確認不引入非必要的 Backend、外部服務或權限。
5. 完成功能實作。
6. 撰寫或更新自動化測試，包含負向測試。
7. 執行 Build 及全部測試。
8. 檢查 Manifest Diff、Network、Storage。
9. 驗證對應 Acceptance Criteria 及安全驗收（`safety-traceability.md`）。
10. 確認對應 Release Gate 狀態。
11. 更新 PRD、Gap Analysis、Handover 等文件。

未驗證項目標示為 NOT RUN 或 BLOCKED，不得標示為 PASS。不得以程式碼完成宣稱平台安全已獲驗證。

---

## 25. Product Summary

Threads Job Search 是一套 Local-first Browser Extension，利用 Threads 現有的帳號、搜尋、貼文及社群互動能力，提供更方便的求職與徵才操作流程。

所有導航由使用者明確觸發，執行前顯示完整內容；Extension 只使用必要權限，不自動化任何 Threads 互動。

第一階段先完成安全修正，再以本人真實求職需求為基礎，透過持續使用、量測及迭代，找出具有實際價值的產品功能。

**Don't build another job platform. Make job searching and recruiting easier on Threads.**
