# Threads Job Search — Product Requirements Document

| Document Information | Description |
| --- | --- |
| Version | v0.2.0 |
| Status | Revised after PRD Review |
| Product Stage | Local MVP / Dogfooding |
| Product Form | Browser Extension |
| Target Browser | Chrome Desktop |
| Initial User | Product Owner |
| Document Path | `docs/prd/PRD.md` |

---

## 1. Product Vision

**Make job searching and recruiting easier on Threads.**

讓所有 Threads 使用者，都能更方便地尋找工作、尋找人才、發布求職及徵才資訊。

本產品不建立另一個人力銀行，而是改善 Threads 既有的求職與徵才操作體驗。

### Short-term Objective

透過本機 Browser Extension，讓產品開發者本人可以立即應用於真實求職活動，持續辨識使用痛點並改善操作流程。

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

依據本次 Repository Review，現有 Browser Extension 已包含以下功能。

| ID | Existing Feature | Status |
| --- | --- | --- |
| E01 | Browser Extension Side Panel | Implemented |
| E02 | Jobs Mode | Implemented |
| E03 | Talent Mode | Implemented |
| E04 | Tag Chips | Implemented |
| E05 | Keyword Search | Implemented |
| E06 | Saved Searches | Implemented |
| E07 | Recent Searches | Implemented |
| E08 | Compose Shortcut | Implemented |
| E09 | Category-based Query Construction | Implemented |
| E10 | Threads Host Validation | Implemented |
| E11 | Extension Build | Passed |
| E12 | Automated Tests | 5 tests passed |

以上狀態來自本次 Review 所提供的資訊，須由後續開發流程再次確認 Repository 實際內容。

### Development Strategy

- 保留現有程式碼。
- 不重新建立專案。
- 不改變已驗證的產品架構。
- 針對現有實作進行 Gap Analysis。
- 以增量方式補足本版 PRD。
- 每次修改須維持既有功能及測試正常。

---

## 4. Architecture Decision Record

### ADR-001 — Retain Browser Extension

**Status：Accepted**

#### Context

原 v0.1 PRD 將產品形式改為 Local Static Web Application，但目前已有可正常 Build 的 Browser Extension。

獨立靜態網頁需要使用者在求職工作台與 Threads 之間切換，反而增加操作成本。

#### Decision

Phase 1 維持 Browser Extension，使用 Chrome Side Panel 提供操作介面。

透過 Chrome Developer Mode 安裝，即可進行本機 Dogfooding。

#### Rationale

| Evaluation | Static Web App | Browser Extension |
| --- | --- | --- |
| 本機執行 | 支援 | 支援 |
| 不需要 Backend | 支援 | 支援 |
| 不需要獨立登入 | 支援 | 支援 |
| 沿用 Threads 登入 | 支援 | 支援 |
| 與 Threads 同時呈現 | 需切換頁面 | Side Panel |
| 本機資料保存 | 受 Origin 影響 | Extension Storage |
| 現有程式碼可重用 | 低 | 高 |
| 開發重工 | 需要 | 不需要 |

#### Consequences

- 移除獨立 Static Web App 開發計畫。
- 保留 Side Panel 為主要操作介面。
- 新功能直接整合至現有 Extension。
- 不引入額外 Backend、Database 或 OAuth。

---

## 5. Product Principles

| Principle | Requirement |
| --- | --- |
| Zero Backend | 不建立業務後端服務 |
| Zero Database Server | 不建立獨立資料庫服務 |
| Zero Authentication | 不建立額外登入及會員系統 |
| Zero API Integration | MVP 不直接呼叫 Threads API |
| Zero AI Dependency | 不依賴 AI 或 LLM |
| Local-first | 個人設定及管理資料保存在 Extension Storage |
| Native Content | Threads 原生貼文及互動方式不變 |
| User-driven | 搜尋、發文及聯繫由使用者主動發起 |
| Minimal Permission | 僅要求必要的瀏覽器權限 |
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

初始測試搜尋主題：

- AI Product Manager
- AI PM
- AI 產品經理
- Technical Product Manager
- Technical Project Manager
- AI Product Builder
- Forward Deployed Engineer
- AI 新創
- 遠端工作

以上僅為預設搜尋條件，不限制未來使用者的產業或職位。

---

## 7. System Boundary

### 7.1 Threads Native Web App

Threads 負責：

- 帳號及登入。
- 使用者身分。
- 貼文及 Topic Tag。
- 搜尋結果。
- 發文、留言及私訊。
- 原始內容與社群關係。

### 7.2 Browser Extension

Extension 負責：

- 求職與徵才操作面板。
- 搜尋意圖與關鍵字組合。
- 常用搜尋條件。
- Tag 管理。
- 最近搜尋紀錄。
- 發文輔助。
- 收藏與應徵進度。
- 本機資料管理。
- 本機產品使用紀錄。

Extension 不擷取或重新儲存 Threads 原始貼文內容。

---

## 8. Information Architecture

```text
Threads Job Search
│
├── Search Workspace
│   ├── Jobs Mode
│   ├── Talent Mode
│   ├── Keyword Search
│   ├── Tag Chips
│   ├── Saved Searches
│   └── Recent Searches
│
├── Publish
│   ├── Job Seeking
│   └── Recruitment
│
├── Bookmarks
│   ├── Interested
│   ├── Contacted
│   ├── Applied
│   ├── Interviewing
│   ├── Offer
│   └── Closed
│
└── Settings
    ├── Tag Management
    ├── Search Preferences
    ├── Data Import / Export
    └── Local Usage Statistics
```

取消獨立 Dashboard。

Search Workspace 為預設首頁及主要操作介面。

---

## 9. Functional Requirements

### F01 — Search Workspace

**Priority：P0**

| ID | Requirement |
| --- | --- |
| F01-01 | 使用 Chrome Side Panel 提供操作介面 |
| F01-02 | 提供 Jobs / Talent 模式切換 |
| F01-03 | 顯示關鍵字搜尋入口 |
| F01-04 | 顯示對應模式的 Tag Chips |
| F01-05 | 顯示 Saved Searches |
| F01-06 | 顯示 Recent Searches |
| F01-07 | 不要求額外登入 |
| F01-08 | 開啟 Threads 搜尋時保留 Side Panel 操作能力 |

### F02 — Search Engine Integration

**Priority：P0**

使用 Threads 原生搜尋功能，不自行建立搜尋引擎。

#### Search Intent Rules

| Mode | Default Intent Term | Example Input | Generated Query |
| --- | --- | --- | --- |
| Jobs | 徵才 | AI PM | AI PM 徵才 |
| Jobs | 徵才 | 產品經理 | 產品經理 徵才 |
| Talent | 求職 | AI PM | AI PM 求職 |
| Talent | 求職 | Python | Python 求職 |
| Custom | User-defined | AI PM | AI PM |

#### Query Construction Rules

- 搜尋內容由 Keyword 與 Intent Term 組成。
- Jobs Mode 預設加入「徵才」。
- Talent Mode 預設加入「求職」。
- 使用者可修改或停用 Intent Term。
- 若輸入已包含相同 Intent Term，不重複加入。
- 空白 Keyword 搭配非空白 Intent Term，仍可執行搜尋。
- 最終搜尋內容為空白時，不執行搜尋。
- 搜尋參數須進行 URL Encoding。
- 每次使用者操作僅執行一組搜尋。

Jobs / Talent Mode 僅代表搜尋意圖，不保證搜尋結果完全排除不相關貼文。

#### Functional Requirements

| ID | Requirement |
| --- | --- |
| F02-01 | 支援自訂 Keyword |
| F02-02 | 根據 Mode 產生 Intent Term |
| F02-03 | 支援修改 Intent Term |
| F02-04 | 支援停用 Intent Term |
| F02-05 | 預設優先搜尋最新貼文 |
| F02-06 | 支援切換原生搜尋排序 |
| F02-07 | 使用 Threads 原生搜尋頁面呈現結果 |
| F02-08 | 每次點擊執行單一搜尋 |
| F02-09 | 不自動開啟多個搜尋分頁 |
| F02-10 | 搜尋失敗時提供原生 Threads 搜尋替代入口 |

#### Search URL Contract

候選 URL：

```text
https://www.threads.com/search?q={encodedQuery}
```

最新貼文候選參數：

```text
filter=recent
```

實際搜尋 URL、參數及排序效果須先通過 Technical POC。

若最新排序參數不支援，應使用 Threads 原生搜尋，並由使用者自行選擇排序。

---

### F03 — Tag Management

**Priority：P0**

MVP 中的 Tag Chips 為本機搜尋捷徑，不等同於已驗證的 Threads 原生 Topic Tag Search。

| ID | Requirement |
| --- | --- |
| F03-01 | 提供預設 Tag Chips |
| F03-02 | 支援新增 Tag |
| F03-03 | 支援編輯 Tag |
| F03-04 | 支援刪除 Tag |
| F03-05 | 支援調整顯示順序 |
| F03-06 | 支援 Jobs / Talent 模式分類 |
| F03-07 | 點擊 Tag 後執行對應關鍵字搜尋 |
| F03-08 | 設定保存於 Extension Storage |
| F03-09 | 支援恢復預設 Tag |

#### Default Tags

| Category | Suggested Keywords |
| --- | --- |
| Recruitment | 徵才、招募、徵人 |
| Job Seeking | 求職、找工作 |
| Technology | AI、軟體工程師 |
| Product | 產品經理、專案經理、PM |
| Startup | 新創 |
| Work Type | 遠端工作、兼職、接案 |

預設 Tag 須透過實際使用驗證，不宣稱為 Threads 熱門 Topic。

---

### F04 — Saved Searches

**Priority：P0**

| ID | Requirement |
| --- | --- |
| F04-01 | 新增常用搜尋 |
| F04-02 | 修改搜尋名稱 |
| F04-03 | 修改 Keyword |
| F04-04 | 修改 Intent Term |
| F04-05 | 保存 Mode |
| F04-06 | 保存最新貼文排序偏好 |
| F04-07 | 刪除常用搜尋 |
| F04-08 | 調整顯示順序 |
| F04-09 | 一鍵執行搜尋 |
| F04-10 | 保存個別搜尋使用次數 |
| F04-11 | 保存最後使用時間 |

#### Search Variants

同一職位的不同名稱應保存為獨立搜尋條件。

例如：

| Search Name | Keyword | Intent |
| --- | --- | --- |
| AI PM | AI PM | 徵才 |
| AI Product Manager | AI Product Manager | 徵才 |
| AI 產品經理 | AI 產品經理 | 徵才 |

MVP 不自動展開同義詞，不自動執行多組搜尋。

---

### F05 — Recent Searches

**Priority：P0**

| ID | Requirement |
| --- | --- |
| F05-01 | 保存使用者實際執行的搜尋 |
| F05-02 | 依最近搜尋時間排序 |
| F05-03 | 最多保存 20 筆紀錄 |
| F05-04 | 相同搜尋移至最新位置，不重複新增 |
| F05-05 | 支援一鍵重新搜尋 |
| F05-06 | 支援保存為 Saved Search |
| F05-07 | 支援清除搜尋紀錄 |

判斷相同搜尋時，應比較 Mode、Keyword、Intent Term 及排序偏好。

---

### F06 — Publish

**Priority：P1**

提供求職與徵才發文輔助。

| ID | Requirement |
| --- | --- |
| F06-01 | 提供發布求職入口 |
| F06-02 | 提供發布徵才入口 |
| F06-03 | 提供可編輯的發文內容 |
| F06-04 | 提供選用的發文範本 |
| F06-05 | 提供單一 Topic Tag 建議或選擇 |
| F06-06 | 優先使用 Threads Web Intent 開啟原生 Composer |
| F06-07 | 由使用者自行確認及發布 |
| F06-08 | Web Intent 不支援時，提供複製文字與開啟 Threads 的替代流程 |

#### Compose Integration

候選 Web Intent：

```text
https://www.threads.com/intent/post?text={encodedText}
```

實際網頁相容性須經 POC 確認。

Topic Tag 不應直接假設可以透過文字參數建立，必要時由使用者在 Threads Composer 中自行選擇。

Extension 不自動送出貼文，不模擬使用者按下 Post。

---

### F07 — Bookmarks & Application Tracking

**Priority：P1**

將 Bookmark 與 Application Tracker 合併，使用單一資料模型管理收藏及後續進度。

| ID | Requirement |
| --- | --- |
| F07-01 | 手動新增 Threads 貼文連結 |
| F07-02 | 支援自訂收藏名稱 |
| F07-03 | 支援個人備註 |
| F07-04 | 支援修改管理狀態 |
| F07-05 | 支援編輯及刪除收藏 |
| F07-06 | 一鍵開啟 Threads 原文 |
| F07-07 | 依狀態篩選收藏 |
| F07-08 | 防止相同貼文重複收藏 |
| F07-09 | 資料保存於 Extension Storage |
| F07-10 | 不自動擷取貼文內容 |

#### Job Status

| Status | Description |
| --- | --- |
| Interested | 有興趣 |
| Contacted | 已聯繫 |
| Applied | 已應徵 |
| Interviewing | 面試中 |
| Offer | 已取得 Offer |
| Closed | 已結案 |

Talent Mode 收藏可使用 Interested、Contacted、Closed 等適用狀態。

初期不針對招募流程另外建立 CRM Pipeline。

---

### F08 — Local Data Management

**Priority：P1**

| ID | Requirement |
| --- | --- |
| F08-01 | 將本機資料匯出為 JSON |
| F08-02 | 匯入 JSON 備份 |
| F08-03 | 驗證匯入資料 Schema |
| F08-04 | 驗證 Schema Version |
| F08-05 | 匯入前顯示資料摘要 |
| F08-06 | 覆蓋既有資料前須使用者確認 |
| F08-07 | 驗證失敗時不得修改既有資料 |
| F08-08 | 支援恢復預設設定 |
| F08-09 | 清除資料前須使用者確認 |

MVP 採用完整備份及完整還原，不實作複雜的資料合併機制。

---

### F09 — Local Usage Analytics

**Priority：P0**

透過本機計數驗證產品是否真正改善求職效率。

| ID | Requirement |
| --- | --- |
| F09-01 | 記錄每日是否使用 Extension |
| F09-02 | 記錄搜尋執行次數 |
| F09-03 | 記錄 Jobs / Talent 使用次數 |
| F09-04 | 記錄 Saved Search 使用次數 |
| F09-05 | 支援使用者手動標記找到相關貼文 |
| F09-06 | 支援使用者記錄搜尋耗時或操作步驟 |
| F09-07 | 提供最近 14 天及 30 天使用摘要 |
| F09-08 | 支援匯出使用紀錄 |
| F09-09 | 支援清除使用紀錄 |
| F09-10 | 所有紀錄僅保存在本機 |

Extension 不監控使用者在 Threads 上的完整瀏覽行為。

相關貼文數量須由使用者主動標記，不根據 Threads 搜尋結果自動判斷。

---

## 10. User Stories & Use Cases

### UC01 — Daily Job Search

**Actor：Job Seeker**

1. 使用者開啟 Threads。
2. 開啟 Extension Side Panel。
3. 選擇 Jobs Mode。
4. 點擊 AI Product Manager 的 Saved Search。
5. Extension 產生對應搜尋條件。
6. Threads 顯示原生搜尋結果。
7. 使用者瀏覽相關徵才貼文。

**Expected Result：**

不需要額外登入，不需要重複輸入搜尋條件，且可在同一瀏覽器視窗繼續操作。

### UC02 — Search Role Variants

1. 使用者點擊 AI PM。
2. 瀏覽 Threads 搜尋結果。
3. 使用者點擊 AI 產品經理。
4. 瀏覽另一組搜尋結果。
5. 使用者點擊 AI Product Manager。
6. 比較不同關鍵字找到的工作機會。

每次搜尋由使用者獨立發起。

### UC03 — Find Talent

1. 使用者切換至 Talent Mode。
2. 輸入 Python。
3. Extension 產生 Python 求職。
4. Threads 顯示原生搜尋結果。
5. 使用者透過原生功能聯繫求職者。

### UC04 — Customize Tags

1. 使用者進入 Tag Management。
2. 新增 AI Builder。
3. 指定適用 Jobs Mode。
4. 調整顯示順序。
5. 返回 Search Workspace。
6. 點擊新 Tag 執行搜尋。

### UC05 — Bookmark a Job

1. 使用者在 Threads 找到工作機會。
2. 複製貼文連結。
3. 在 Extension 新增 Bookmark。
4. 輸入名稱及備註。
5. 設定狀態為 Interested。
6. 後續依實際聯繫進度修改狀態。

### UC06 — Publish Job Seeking Post

1. 使用者選擇發布求職。
2. 編輯求職內容。
3. 選擇一個建議 Topic Tag。
4. Extension 開啟 Threads Composer，或提供替代操作。
5. 使用者確認內容及 Topic Tag。
6. 使用者自行發布。

### UC07 — Backup and Restore

1. 使用者匯出本機 JSON。
2. 使用者選擇匯入備份。
3. Extension 驗證 Schema、版本及資料內容。
4. 顯示匯入摘要。
5. 使用者確認覆蓋。
6. Extension 還原資料。

### Exception Flow — Threads Not Logged In

Threads 自行顯示原生登入介面。

Extension 不讀取 Cookie，不取得 Access Token，不處理帳號密碼。

---

## 11. UI / UX Requirements

### Main Layout

```text
┌───────────────────────────────────────────┬──────────────────┐
│                                           │ Threads Job      │
│                                           │ Search           │
│                                           ├──────────────────┤
│                                           │ Jobs | Talent    │
│                                           │                  │
│                                           │ Keyword          │
│          Threads Native Web App           │ [_____________]  │
│                                           │ Intent: 徵才     │
│          Original Search Results          │ Latest: ON       │
│                                           │ [Search]         │
│          Posts / Replies / Profile        │                  │
│                                           │ Quick Tags       │
│                                           │ [AI] [PM] [新創] │
│                                           │                  │
│                                           │ Saved Searches   │
│                                           │ Recent Searches  │
│                                           │                  │
│                                           ├──────────────────┤
│                                           │ Bookmarks        │
│                                           │ Publish          │
│                                           │ Settings         │
└───────────────────────────────────────────┴──────────────────┘
```

### UI Requirements

- Desktop First。
- Side Panel 為主要操作介面。
- 不重新呈現 Threads 原始貼文。
- Jobs / Talent 模式須清楚區隔。
- 常用搜尋應可一鍵執行。
- 顯示實際產生的搜尋意圖。
- 所有使用者自訂內容以純文字呈現。
- 不因 Extension 操作而破壞 Threads 原生功能。
- MVP 不新增 Dark Mode 設定。

---

## 12. Technical Architecture

### 12.1 System Architecture

```text
Chrome Browser
│
├── Threads Native Web App
│   ├── Native Authentication
│   ├── Native Search
│   ├── Search Results
│   ├── Composer
│   └── Social Interactions
│
└── Threads Job Search Extension
    ├── Side Panel UI
    ├── Search Query Builder
    ├── Native Navigation
    ├── Tag Management
    ├── Saved Searches
    ├── Recent Searches
    ├── Bookmarks
    ├── Compose Helper
    ├── Import / Export
    ├── Local Analytics
    └── Chrome Extension Storage
```

### 12.2 Technology Constraints

| Component | Technology / Decision |
| --- | --- |
| Runtime | Chrome Extension |
| Extension Standard | Manifest V3 |
| User Interface | Chrome Side Panel |
| Frontend Framework | Reuse existing implementation |
| Build Tool | Reuse existing implementation |
| Local Persistence | `chrome.storage.local` |
| Authentication | Threads Native Login |
| Search | Threads Native Search |
| Backend | None |
| Database Server | None |
| AI | None |

不要求更換現有 Framework 或 Build Tool。

### 12.3 Repository Management

本 PRD 路徑：

```text
docs/prd/PRD.md
```

開發前應先檢查實際 Repository 目錄、Manifest、Storage Module、Search Module、UI Components 與 Tests。

不得依據假設的目錄結構重新建立專案。

---

## 13. Local Data Model

以下為目標邏輯資料模型。

實際欄位命名及儲存結構應優先相容既有程式碼。若需修改既有資料格式，須設計 Migration。

### 13.1 SearchPreset

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| name | String | 搜尋名稱 |
| keyword | String | 搜尋關鍵字 |
| mode | Enum | jobs / talent |
| intentTerm | String | 搜尋意圖，允許空白 |
| sortRecent | Boolean | 最新貼文優先 |
| sortOrder | Number | 顯示順序 |
| usageCount | Number | 累計使用次數 |
| lastUsedAt | Datetime / Null | 最後使用時間 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

暫不使用 keyword / topic 的 searchMode 欄位。

### 13.2 TagPreset

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| label | String | 顯示名稱 |
| keyword | String | 實際搜尋詞 |
| mode | Enum | jobs / talent / both |
| sortOrder | Number | 顯示順序 |
| enabled | Boolean | 是否顯示 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

### 13.3 SearchHistory

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| keyword | String | 搜尋關鍵字 |
| mode | Enum | jobs / talent |
| intentTerm | String | 搜尋意圖 |
| finalQuery | String | 最終搜尋內容 |
| sortRecent | Boolean | 排序偏好 |
| searchedAt | Datetime | 搜尋時間 |

Maximum Records：20。

### 13.4 Bookmark

| Field | Type | Description |
| --- | --- | --- |
| id | String | 唯一識別碼 |
| url | String | Threads 貼文 URL |
| title | String | 使用者自訂名稱 |
| note | String | 使用者備註 |
| mode | Enum | jobs / talent |
| status | Enum | 個人管理狀態 |
| createdAt | Datetime | 建立時間 |
| updatedAt | Datetime | 更新時間 |

不另外建立 Application Entity。

### 13.5 Settings

| Field | Type | Description |
| --- | --- | --- |
| schemaVersion | Number | 資料格式版本 |
| defaultMode | Enum | jobs / talent |
| jobsIntentTerm | String | 預設徵才意圖 |
| talentIntentTerm | String | 預設求職意圖 |
| sortRecent | Boolean | 預設最新排序 |

不包含尚未開發的 Theme 欄位。

### 13.6 DailyUsage

| Field | Type | Description |
| --- | --- | --- |
| date | String | 使用者本地日期 |
| searchCount | Number | 搜尋次數 |
| jobsSearchCount | Number | Jobs 搜尋次數 |
| talentSearchCount | Number | Talent 搜尋次數 |
| savedSearchCount | Number | 常用搜尋使用次數 |
| relevantPostCount | Number | 使用者標記的相關貼文數 |
| used | Boolean | 當日是否實際使用 |

### 13.7 ValidationSession

| Field | Type | Description |
| --- | --- | --- |
| id | String | 驗證識別碼 |
| method | Enum | native / extension |
| keyword | String | 測試搜尋條件 |
| durationSeconds | Number / Null | 找到相關貼文所需時間 |
| interactionSteps | Number / Null | 操作步驟數 |
| relevantPostCount | Number | 相關貼文數 |
| recordedAt | Datetime | 紀錄時間 |

### 13.8 Data Persistence Rules

- 所有資料保存於 `chrome.storage.local`。
- 不使用 file:// Local Storage。
- Search History 最多保存 20 筆。
- DailyUsage 預設保存最近 90 天。
- ValidationSession 最多保存 100 筆。
- Schema 修改須考慮既有資料遷移。
- 資料匯入失敗不得破壞既有資料。
- Extension 被解除安裝時，本機資料可能遺失。

---

## 14. Security & Privacy Requirements

| ID | Requirement |
| --- | --- |
| SEC01 | 僅允許 HTTPS Threads 連結 |
| SEC02 | Hostname 必須符合明確的 Allowed Host List |
| SEC03 | 不允許透過任意輸入直接控制 Navigation URL |
| SEC04 | Bookmark URL 必須符合 Threads 貼文路徑格式 |
| SEC05 | 使用者輸入以純文字呈現，不作為 HTML 執行 |
| SEC06 | 匯入資料須通過 Schema Validation |
| SEC07 | 不接受未知且不相容的 Schema Version |
| SEC08 | 不讀取 Cookie、Access Token 或帳號密碼 |
| SEC09 | 不呼叫未公開 Threads API |
| SEC10 | 不進行背景自動資料擷取 |
| SEC11 | 不將使用者資料傳送至外部伺服器 |
| SEC12 | 僅使用必要的 Extension Permissions |

### Allowed Hosts

初始候選清單：

```text
www.threads.com
threads.net
```

實際使用的官方網域與轉址須經 POC 驗證。

如需新增其他 Threads 官方 hostname，須明確更新 Allowed Host List 與測試。

不可僅使用字串包含或字尾比對判定安全網域。

### Bookmark URL Validation

候選路徑格式：

```text
/@username/post/{postId}
```

驗證條件：

- Protocol 為 HTTPS。
- Hostname 符合 Allowed Host List。
- Path 為支援的 Threads 貼文路徑。
- 不包含 URL Username 或 Password。
- 不包含非預期 Port。
- 移除不必要的追蹤參數後進行重複收藏檢查。

### Safe Rendering

- 使用 `textContent` 或 Framework 預設安全文字渲染。
- 不使用未經處理的 `innerHTML`。
- 使用者標題、備註及搜尋條件不得被當作程式碼執行。
- 匯入資料須符合欄位型別、長度及 Enum 限制。

---

## 15. Technical POC

既有功能應優先進行 Regression Test，而非重新實作。

| ID | Validation Item | Expected Result |
| --- | --- | --- |
| POC01 | Existing Build | 現有 Extension 可正常 Build |
| POC02 | Existing Tests | 原有 5 項測試全部通過 |
| POC03 | Side Panel | 可與 Threads 同時呈現 |
| POC04 | Native Session | 沿用同一瀏覽器的 Threads 登入 |
| POC05 | Keyword Search | 搜尋條件可正確傳遞 |
| POC06 | Latest Sorting | 確認 filter=recent 實際排序效果 |
| POC07 | Web Intent | 確認可預填文字並開啟 Composer |
| POC08 | Storage | 重開瀏覽器後資料仍存在 |
| POC09 | Bookmark URL | 驗證正式貼文路徑及官方網域 |
| POC10 | Native Topic Tag | 確認是否存在可支援的原生導航方式 |

### POC Decision Rules

- 最新排序無法使用：保留原生搜尋及手動排序。
- Web Intent 無法使用：提供文字複製及原生發文替代流程。
- Topic Search 無法使用：維持 Keyword Search。
- 不因 POC 失敗而導入爬蟲、Backend 或未公開 API。

Native Topic Tag Search 不作為 MVP Release Blocker。

---

## 16. MVP Scope & Priorities

| Feature | Priority | Target Milestone |
| --- | --- | --- |
| F01 Search Workspace | P0 | M0 |
| F02 Search Integration | P0 | M1 |
| F03 Tag Management | P0 | M2 |
| F04 Saved Searches | P0 | M2 |
| F05 Recent Searches | P0 | M2 |
| F06 Publish | P1 | M4 |
| F07 Bookmarks & Tracking | P1 | M3 |
| F08 Data Management | P1 | M4 |
| F09 Local Analytics | P0 | M2 |

P0 為第一輪正式 Dogfooding 的必要功能。

P1 為本版完整 MVP 的交付範圍。

不等待所有 P1 功能完成才開始使用。

---

## 17. Development Milestones

### M0 — Baseline Audit

- 檢查現有 Repository。
- 確認現有功能及資料格式。
- 執行 Build 與 Tests。
- 建立 PRD Gap Analysis。
- 確認 Extension 可正常安裝及操作。

### M1 — Search Validation & Hardening

- 驗證 Jobs / Talent 搜尋規則。
- 驗證搜尋 URL。
- 驗證最新貼文排序。
- 確認一組搜尋對應一次使用者操作。
- 補足搜尋相關測試。

完成後即可開始非正式日常使用。

### M2 — Search Personalization & Analytics

- Tag Management。
- Saved Search 擴充欄位。
- Recent Search 上限及去重。
- 本機使用計數。
- 產品效率驗證紀錄。

完成後開始正式兩週 Dogfooding。

### M3 — Bookmarks & Tracking

- 手動收藏貼文。
- URL Validation。
- 個人備註。
- 收藏狀態管理。
- 重複收藏檢查。

### M4 — Publish & Data Management

- 驗證 Web Intent。
- 求職／徵才發文輔助。
- 單一 Topic Tag 建議。
- JSON Export。
- JSON Import。
- Schema Validation。
- Data Migration 與備份還原測試。

### M5 — MVP Review

- 彙整兩週使用紀錄。
- 比較原生搜尋與 Extension。
- 盤點所有 P0 / P1 功能。
- 確認是否具備對外測試價值。
- 決定下一階段開發範圍。

M3、M4 可在 Dogfooding 期間進行增量開發。

---

## 18. Acceptance Criteria

| ID | Feature | Acceptance Criteria |
| --- | --- | --- |
| AC01 | Build | Extension 可正常 Build |
| AC02 | Regression | 原有 5 項測試全部通過 |
| AC03 | Installation | 可使用 Chrome Developer Mode 安裝 |
| AC04 | Authentication | 不需要額外登入 |
| AC05 | Workspace | Side Panel 可與 Threads 同時呈現 |
| AC06 | Jobs Search | AI PM 預設產生 AI PM 徵才 |
| AC07 | Talent Search | AI PM 預設產生 AI PM 求職 |
| AC08 | Query Customization | 可修改或停用 Intent Term |
| AC09 | Query Safety | 空白最終 Query 不執行搜尋 |
| AC10 | Sorting | 最新排序有效，或提供手動排序替代方式 |
| AC11 | Navigation | 一次操作只執行一組搜尋 |
| AC12 | Tag Management | 可新增、編輯、刪除、排序 Tag |
| AC13 | Saved Searches | 可新增、修改、刪除及執行 |
| AC14 | Recent Searches | 去重且最多保存 20 筆 |
| AC15 | Persistence | 重開瀏覽器後保留資料 |
| AC16 | Bookmark | 可新增有效 Threads 貼文連結 |
| AC17 | Duplicate Bookmark | 不重複建立同一貼文收藏 |
| AC18 | Tracking | 可修改收藏狀態及備註 |
| AC19 | Publish | 可開啟原生 Composer 或替代流程 |
| AC20 | Publish Safety | 不自動發布貼文 |
| AC21 | Export | 可匯出完整本機備份 |
| AC22 | Import | 有效 JSON 經確認後可成功還原 |
| AC23 | Invalid Import | 無效 JSON 不修改原有資料 |
| AC24 | Security | 非允許網域及無效貼文 URL 被拒絕 |
| AC25 | XSS | 使用者輸入不被當作 HTML 執行 |
| AC26 | Analytics | 正確保存搜尋及每日使用次數 |
| AC27 | Privacy | 無使用者資料上傳至外部服務 |
| AC28 | Independence | 不依賴自建 Backend、DB 或 AI API |

---

## 19. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR01 | Performance | 本機操作不依賴額外網路服務 |
| NFR02 | Reliability | 搜尋失敗不影響本機資料 |
| NFR03 | Privacy | 使用紀錄保存在本機 |
| NFR04 | Security | 遵守 Security Requirements |
| NFR05 | Compatibility | 優先支援 Chrome Desktop |
| NFR06 | Maintainability | 搜尋導航邏輯集中管理 |
| NFR07 | Testability | Query Builder、Storage 及 URL Validation 可測試 |
| NFR08 | Recoverability | 支援資料匯出及還原 |
| NFR09 | Regression | 不破壞既有功能 |
| NFR10 | Cost | 不產生自建伺服器營運支出 |

---

## 20. Product Validation

### 20.1 Dogfooding Objective

驗證 Extension 是否比直接使用 Threads 更方便。

主要驗證工具本身，而非求職者的市場競爭力。

不以應徵成功率、面試率及 Offer 數量作為 MVP 核心 KPI。

### 20.2 Validation Metrics

| Metric | Measurement | Target |
| --- | --- | --- |
| Active Days | 每週實際使用天數 | 至少 4 天 |
| Observation Period | 正式使用期間 | 連續 2 週 |
| Search Efficiency | 與原生搜尋相比的操作步驟 | 減少至少 30% |
| Time to Relevant Post | 找到相關貼文所需時間 | 中位數改善至少 20% |
| Relevant Posts | 每週手動標記相關貼文 | 至少 5 則 |
| Saved Search Usage | 常用搜尋重複使用次數 | 每週至少 5 次 |
| Data Persistence | 本機資料正常保存 | 無非預期遺失 |
| Critical Defects | 影響主要操作的缺陷 | 0 |

上述為初始產品驗證門檻，須在正式測試開始前確認。

### 20.3 Baseline Comparison

使用相同或相近的搜尋任務，比較：

- Native Threads Search。
- Threads Job Search Extension。

每種方式至少執行 10 次具可比較性的搜尋任務。

記錄：

- 操作步驟數。
- 找到第一則相關貼文所需時間。
- 是否找到相關工作機會。
- 是否需要重新輸入搜尋條件。

搜尋結果受時間及 Threads 排序影響，應記錄沒有找到相關貼文的情況，避免只比較成功案例。

### 20.4 MVP Exit Criteria

符合以下條件，方可判定 MVP 驗證完成：

- 所有 P0 功能通過 Acceptance Criteria。
- P1 功能完成，或有明確核准的延後決策。
- 連續兩週達到最低使用頻率。
- 有原生搜尋與 Extension 的比較紀錄。
- 搜尋效率達到設定的改善門檻。
- 無 Critical Defect。
- 已辨識下一階段值得改善的使用者痛點。

若效率改善不明顯，應優先調整產品操作流程，而非增加 AI 或後端架構。

---

## 21. Risks & Open Issues

| ID | Risk | Mitigation |
| --- | --- | --- |
| R01 | Threads 搜尋 URL 改變 | 集中管理 URL Builder |
| R02 | 最新排序參數失效 | POC 驗證及手動排序替代 |
| R03 | Web Intent 不支援 | 複製文字及原生發文入口 |
| R04 | 搜尋意圖無法準確區分貼文 | 允許自訂及停用 Intent |
| R05 | Extension 移除造成資料遺失 | M4 提供 JSON Backup |
| R06 | 原生功能已足夠 | 使用效率比較驗證差異化 |
| R07 | Threads 平台政策限制 | 不爬取、不使用未公開 API |
| R08 | Topic Tag 原生搜尋不明確 | MVP 維持 Keyword Search |
| R09 | 資料格式修改造成舊資料問題 | Schema Version 與 Migration |
| R10 | 搜尋結果不足 | 支援多組獨立 Saved Searches |
| R11 | 使用指標受到求職市場波動影響 | 優先採用操作效率指標 |
| R12 | 現有程式碼與 PRD 不一致 | M0 完成 Gap Analysis |

---

## 22. Out of Scope

- Backend Server。
- Database Server。
- 獨立網站會員系統。
- OAuth Integration。
- Threads API Integration。
- Scraper。
- 自動化大量搜尋。
- 自動化貼文擷取。
- 自動發文或私訊。
- AI 職缺分類。
- AI 人才媒合。
- Vector Database。
- 結構化職缺資料庫。
- 跨裝置資料同步。
- Mobile App。
- 付費及訂閱機制。

---

## 23. Product Roadmap

| Phase | Objective | Product Form |
| --- | --- | --- |
| Phase 1 | 本人真實求職使用 | Local Browser Extension |
| Phase 2 | 改善搜尋、發布及管理效率 | Enhanced Extension |
| Phase 3 | 驗證其他求職者及招募者需求 | Limited User Testing |
| Phase 4 | 視需求正式發布 | Public Extension |

不預先承諾開發 Backend、AI Service 或獨立求職網站。

---

## 24. Definition of Done

每項開發任務完成前，必須：

1. 確認對應 PRD Requirement ID。
2. 撰寫或更新 User Story 與 Use Case。
3. 檢查既有程式碼及資料模型。
4. 評估功能修改對現有 Module 的影響。
5. 確認不引入非必要的 Backend 或外部服務。
6. 完成功能實作。
7. 撰寫或更新 Automated Tests。
8. 執行 Build 及 Regression Tests。
9. 驗證對應 Acceptance Criteria。
10. 更新必要的產品及技術文件。

不得以完成程式碼修改直接視為功能驗收完成。

---

## 25. Product Summary

Threads Job Search 是一套 Local-first Browser Extension。

它利用 Threads 現有的帳號、搜尋、貼文及社群互動能力，提供更方便的求職與徵才操作流程。

第一階段以本人真實求職需求為基礎，透過持續使用、量測及迭代，找出具有實際價值的產品功能。

**Don't build another job platform. Make job searching and recruiting easier on Threads.**
