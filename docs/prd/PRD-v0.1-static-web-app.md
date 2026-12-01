# Threads Job Search — Product Requirements Document

**版本：v0.1.0**

**產品階段：Local POC / MVP**

**產品形式：本機靜態網頁（Local Static Web Application）**

**產品定位：Make Job Searching and Recruiting Easier on Threads**

---

## 1. Product Background｜產品背景

Threads 已逐漸成為求職者、企業、創業者及招募人員發布求職與徵才資訊的社群平台。

然而，目前 Threads 仍以一般社群互動為主要設計方向，並未針對求職及徵才提供專屬操作流程。

使用者必須自行搜尋不同的 Topic Tag、關鍵字及貼文，才能找到相關工作機會或人才。

本產品希望利用 Threads 現有的帳號、貼文、搜尋及社群互動功能，建立一套更方便的求職與徵才操作介面。

初期以本機靜態網頁進行概念驗證，由產品開發者本人作為第一位真實使用者，透過日常求職行為持續驗證及改善產品。

---

## 2. Product Vision｜產品願景

**讓所有 Threads 使用者，都能更方便地求職與徵才。**

不重新建立人力銀行，不搬移社群資料，也不要求使用者改變既有社群使用習慣。

產品應成為 Threads 的求職與徵才輔助工具。

## 3. Product Goals｜產品目標

| ID | 目標 | 說明 |
|---|---|---|
| G01 | 降低搜尋成本 | 減少反覆搜尋關鍵字及 Topic Tag 的操作 |
| G02 | 提升資訊發現效率 | 更方便找到 Threads 上的工作機會與人才 |
| G03 | 降低使用門檻 | 不需要額外註冊、登入或授權 |
| G04 | 保留社群互動 | 所有發文、留言及聯繫仍透過 Threads 完成 |
| G05 | 降低開發成本 | 不建立後端及資料庫服務 |
| G06 | 驗證實際需求 | 透過真實求職情境驗證產品價值 |

### Non-Goals

- 建立獨立人力銀行。
- 建立職缺聚合資料庫。
- 建立獨立會員系統。
- 建立 AI 人才媒合系統。
- 取代 Threads 原生搜尋引擎。
- 初期商業化或收費。

---

## 4. Product Principles｜產品設計原則

| Principle | Definition |
|---|---|
| Zero Backend | 不建立自有後端服務 |
| Zero Database Server | 不建立獨立資料庫 |
| Zero Authentication | 不建立登入及會員系統 |
| Zero API Integration | 初期不串接 Threads API |
| Zero AI Dependency | 不依賴 LLM 或 AI 模型 |
| Local-first | 個人設定及管理資料保存在本機 |
| Native Content | 保留 Threads 原生貼文及互動方式 |
| User-driven | 所有 Threads 操作由使用者主動發起 |

Threads 作為外部應用與內容來源，本產品僅負責改善操作體驗。

---

## 5. Target Users｜目標使用者

| Persona | 使用需求 | MVP 優先級 |
|---|---|---|
| Job Seeker | 尋找工作機會 | P0 |
| Recruiter | 尋找主動求職人才 | P0 |
| Hiring Manager | 發布徵才資訊 | P1 |
| Job Candidate | 發布個人求職資訊 | P1 |
| Freelancer | 尋找接案與合作機會 | P2 |

### Initial User

第一階段由產品開發者本人進行實際求職驗證。

初始搜尋情境包含：

- AI Product Manager
- Technical Product Manager
- Technical Project Manager
- AI Product Builder
- Forward Deployed Engineer
- AI 新創公司
- 遠端工作

上述搜尋條件僅作為初始測試資料，不限制產品未來適用的產業及職位。

---

## 6. System Scope｜系統範圍

### 6.1 Threads 負責的功能

| 功能 | 負責系統 |
|---|---|
| 使用者登入 | Threads |
| 帳號管理 | Threads |
| 使用者身分 | Threads |
| 原始貼文 | Threads |
| Topic Tag | Threads |
| 自訂動態（Custom Feed） | Threads |
| 貼文搜尋 | Threads |
| 發文 | Threads |
| 留言 | Threads |
| 私訊 | Threads |

### 6.2 Local Web App 負責的功能

| 功能 | 負責系統 |
|---|---|
| 求職操作入口 | Local Web App |
| 徵才操作入口 | Local Web App |
| 搜尋條件管理 | Local Web App |
| Topic Tag 捷徑 | Local Web App |
| 搜尋工作流程 | Local Web App |
| 職缺連結收藏 | Local Storage |
| 個人應徵狀態 | Local Storage |

---

## 7. Information Architecture｜資訊架構

```text
Threads Job Search
│
├── Dashboard
│
├── Find Jobs
│   ├── Topic Tags
│   ├── Keyword Search
│   ├── Saved Searches
│   └── Recent Searches
│
├── Find Talent
│   ├── Topic Tags
│   ├── Keyword Search
│   └── Saved Searches
│
├── Publish
│   ├── Job Seeking
│   └── Recruitment
│
├── My Workspace
│   ├── Bookmarks
│   └── Application Tracker
│
└── Settings
    ├── Search Preferences
    ├── Tag Management
    └── Local Data Management
```

---

## 8. Functional Requirements｜功能需求

### F01 — Dashboard

**Priority：P0**

提供統一的求職與徵才操作入口。

| ID | Requirement |
|---|---|
| F01-01 | 提供 Find Jobs 入口 |
| F01-02 | 提供 Find Talent 入口 |
| F01-03 | 顯示常用搜尋條件 |
| F01-04 | 提供 Threads 原生網站入口 |
| F01-05 | 不要求額外登入 |

### F02 — Find Jobs

**Priority：P0**

讓求職者快速搜尋 Threads 上的徵才資訊。

| ID | Requirement |
|---|---|
| F02-01 | 支援自訂關鍵字搜尋 |
| F02-02 | 提供預設徵才 Topic Tag |
| F02-03 | 支援使用者新增搜尋條件 |
| F02-04 | 導向 Threads 原生搜尋結果 |
| F02-05 | 支援保存常用搜尋條件 |
| F02-06 | 支援查看最近搜尋紀錄 |
| F02-07 | 不重新擷取或渲染 Threads 貼文 |
| F02-08 | 關鍵字搜尋自動加上徵才類搜尋詞（例：「AI PM 徵才」），以區分徵才與求職貼文 |

### F03 — Find Talent

**Priority：P0**

讓企業及招募人員更方便搜尋求職者。

| ID | Requirement |
|---|---|
| F03-01 | 提供求職相關 Topic Tag |
| F03-02 | 支援技能及職位關鍵字搜尋 |
| F03-03 | 支援保存人才搜尋條件 |
| F03-04 | 導向 Threads 原生搜尋結果 |
| F03-05 | 使用 Threads 原生互動方式聯繫人才 |
| F03-06 | 關鍵字搜尋自動加上求職類搜尋詞（例：「React 求職」） |

### F04 — Topic Tag Management

**Priority：P0**

建立可由使用者自行管理的搜尋主題。

| ID | Requirement |
|---|---|
| F04-01 | 提供預設 Topic Tag |
| F04-02 | 支援新增 Tag |
| F04-03 | 支援編輯 Tag |
| F04-04 | 支援刪除 Tag |
| F04-05 | 支援調整 Tag 排序 |
| F04-06 | Tag 設定保存於本機 |

初始搜尋主題：

| Category | Search Terms |
|---|---|
| Recruitment | 徵才、招募、徵人 |
| Job Seeking | 求職、找工作、待業 |
| Technology | AI、軟體工程師、科技業 |
| Product | 產品經理、專案經理、PM |
| Startup | 新創、新創徵才 |
| Work Type | 遠端工作、兼職、接案 |

上述搜尋詞須透過實際 Threads 搜尋結果進行調整，不假設所有搜尋詞均為有效或熱門 Topic Tag。

#### 搜尋方式 Search Approach

本產品不自建搜尋，所有搜尋入口皆導向 Threads 原生功能：

| 方式 | 說明 | 範例 |
|---|---|---|
| Topic Tag | 以 Threads Topic Tag 作為搜尋入口 | 徵才、求職、遠端工作 |
| Keyword | 以職稱、技能或產業關鍵字搜尋，並依 Find Jobs / Find Talent 加上對應搜尋詞 | AI PM 徵才、React 求職 |
| Custom Feed | 使用者於 Threads 原生建立以主題或關鍵字為基礎的自訂動態，本產品保存其連結作為一鍵入口 | 「AI 徵才」自訂動態 |

- Custom Feed 由使用者在 Threads 內自行建立及管理，本產品僅保存連結，不讀取動態內容。
- Topic Tag 是否有獨立頁面或 URL、Custom Feed 是否可由連結直接開啟，於 POC05、POC08 驗證。

### F05 — Saved Searches

**Priority：P0**

減少使用者每天重複輸入搜尋條件的操作。

| ID | Requirement |
|---|---|
| F05-01 | 新增常用搜尋 |
| F05-02 | 修改搜尋名稱及關鍵字 |
| F05-03 | 刪除常用搜尋 |
| F05-04 | 一鍵執行搜尋 |
| F05-05 | 調整常用搜尋排序 |
| F05-06 | 關閉網頁後仍保留設定 |

### F06 — Publish

**Priority：P1**

輔助使用者發布求職與徵才資訊。

| ID | Requirement |
|---|---|
| F06-01 | 提供發布求職入口 |
| F06-02 | 提供發布徵才入口 |
| F06-03 | 提供建議 Topic Tag |
| F06-04 | 提供選用發文範本 |
| F06-05 | 支援複製發文內容 |
| F06-06 | 開啟 Threads 原生網站 |
| F06-07 | 由使用者自行確認及發布 |

不實作自動發文。

### F07 — Bookmarks

**Priority：P1**

讓使用者在本機保存有興趣的工作機會或人才貼文。

| ID | Requirement |
|---|---|
| F07-01 | 手動新增 Threads 貼文連結 |
| F07-02 | 支援自訂收藏名稱 |
| F07-03 | 支援個人備註 |
| F07-04 | 支援刪除收藏 |
| F07-05 | 一鍵開啟 Threads 原文 |
| F07-06 | 收藏資料保存在本機 |

初期僅保存使用者主動輸入的貼文 URL、名稱及備註，不擷取原始貼文內容。

### F08 — Application Tracker

**Priority：P2**

提供基本求職進度管理。

| Status | Definition |
|---|---|
| Interested | 有興趣 |
| Contacted | 已聯繫 |
| Applied | 已應徵 |
| Interviewing | 面試中 |
| Offer | 已取得 Offer |
| Closed | 已結案 |

所有狀態由使用者手動管理，不需要讀取 Threads 私訊或其他通訊資料。

### F09 — Local Data Management

**Priority：P1**

| ID | Requirement |
|---|---|
| F09-01 | 匯出個人設定為 JSON |
| F09-02 | 匯入個人設定 |
| F09-03 | 清除本機設定 |
| F09-04 | 清除本機收藏及管理資料前須確認 |

---

## 9. User Stories & Use Cases

### UC01 — 每日求職搜尋

**Actor：Job Seeker**

**Precondition：** 使用者已在同一瀏覽器登入 Threads。

**Main Flow：**

1. 使用者開啟本機求職網站。
2. 系統顯示已保存的常用搜尋。
3. 使用者選擇 AI Product Manager。
4. 系統於瀏覽器開啟 Threads 原生搜尋頁面。
5. 使用者瀏覽徵才貼文。
6. 使用者透過 Threads 原生功能聯繫發文者。

**Expected Result：** 使用者無須重新登入或輸入常用搜尋條件，即可開始求職活動。

### UC02 — 新增搜尋條件

**Actor：Job Seeker**

1. 使用者進入 Find Jobs。
2. 輸入職稱或搜尋關鍵字。
3. 執行 Threads 搜尋。
4. 選擇保存此搜尋條件。
5. 系統將設定保存至本機。

### UC03 — 尋找人才

**Actor：Recruiter**

1. 使用者進入 Find Talent。
2. 選擇求職 Tag 或輸入技能關鍵字。
3. 系統開啟 Threads 原生搜尋頁面。
4. 使用者瀏覽求職貼文。
5. 使用者透過 Threads 聯繫人才。

### UC04 — 收藏職缺

**Actor：Job Seeker**

1. 使用者於 Threads 找到有興趣的職缺。
2. 複製原始貼文連結。
3. 回到本機求職網站。
4. 新增收藏名稱、連結及個人備註。
5. 系統保存收藏資料。

### UC05 — 發布求職資訊

**Actor：Job Seeker**

1. 使用者進入 Publish。
2. 選擇發布求職。
3. 使用者輸入或修改求職內容。
4. 系統提供建議 Tag 及發文範本。
5. 使用者複製內容並開啟 Threads。
6. 使用者自行確認及發布貼文。

### Exception Flow — Threads 尚未登入

1. 使用者執行 Threads 相關操作。
2. Threads 顯示登入畫面。
3. 使用者透過 Threads 原生流程完成登入。
4. 使用者繼續原本的搜尋或發文操作。

本產品不處理任何登入憑證。

---

## 10. UI/UX Requirements

### Design Direction

- Desktop First。
- 採用類似求職工作台的三欄式或雙欄式介面。
- 保持操作簡潔，避免複製 Threads 社群介面。
- 首頁優先提供常用搜尋及快速操作。
- 支援 Light Mode 與 Dark Mode 可列為後續需求。

### Main Layout

```text
┌─────────────────────────────────────────────────┐
│ Threads Job Search                  Settings    │
├──────────────┬──────────────────────────────────┤
│              │                                  │
│ Dashboard    │ Find Jobs                        │
│              │                                  │
│ Find Jobs    │ [ Enter keyword... ] [ Search ]  │
│ Find Talent  │                                  │
│              │ Topic Tags                       │
│ Publish      │ [徵才] [AI] [新創] [遠端工作]       │
│              │                                  │
│ Bookmarks    │ Saved Searches                   │
│ Applications │                                  │
│              │ AI Product Manager         [Go]  │
│ Settings     │ AI Product Builder         [Go]  │
│              │ Technical PM               [Go]  │
│              │                                  │
│              │ Recent Searches                  │
│              │                                  │
└──────────────┴──────────────────────────────────┘
```

MVP 不在本機網頁中嵌入 Threads 完整搜尋結果，而是透過新分頁開啟原生搜尋頁面。

---

## 11. Technical Architecture｜技術架構

### Phase 1：Local Static Web Application

| Component | Technology |
|---|---|
| Frontend | HTML / CSS / JavaScript |
| State Management | Vanilla JavaScript |
| Data Storage | Browser Local Storage |
| Authentication | Threads Native Login |
| Navigation | Browser Native Navigation |
| Search Engine | Threads Native Search |
| Runtime | Local Browser |
| Backend | None |
| Database Server | None |

初期不要求 React、Next.js 或其他前端框架。

### Architecture

```text
User
  │
  ▼
Local Static Web App
  ├── Dashboard
  ├── Search Configuration
  ├── Bookmarks
  └── Local Storage
  │
  │ User-triggered Navigation
  ▼
Threads Native Web App
  ├── Authentication
  ├── Search
  ├── Topic Tags
  ├── Posts
  └── Social Interactions
```

### Technical Constraints

本機靜態網頁與 Threads 位於不同 Origin，受瀏覽器 Same-Origin Policy 限制。

因此：

- 本機網頁不能直接讀取 Threads 登入狀態。
- 不能直接讀取 Threads 網頁 DOM。
- 不能直接讀取 Threads 原生搜尋結果。
- 不能假設 Threads 支援 iframe 嵌入。
- 不能直接操作 Threads 發文介面。
- 可以透過瀏覽器導航開啟 Threads 網頁。
- Threads 登入狀態由瀏覽器及 Threads 自行管理。

### Local Runtime Constraints

- 瀏覽器不允許以 `file://` 載入 ES Modules；若直接開啟本機 HTML，須使用一般 `<script>` 載入。
- Local Storage 依 Origin 隔離：`file://`、`localhost:8000`、`localhost:5500` 視為不同 Origin，切換開啟方式會導致資料看似遺失。
- POC 階段須固定一種開啟方式（直接開啟檔案，或固定 Port 的本機 Static Server），並寫入 README。

若後續需要更深度的原生介面整合，再評估 Browser Extension。

### Suggested File Structure

```text
threads-job-search/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── search.js
│   ├── storage.js
│   └── bookmarks.js
├── config/
│   └── default-searches.js
├── assets/
├── tests/
├── docs/
│   ├── PRD.md
│   └── POC-Report.md
└── README.md
```

---

## 12. Local Data Model

本產品不建立 Threads 原始貼文資料庫。

POC 階段不預先定義結構化資料模型。本機資料以單一 JSON 物件存放於 Local Storage，欄位依實際使用需求逐步調整。

- 資料內容以使用者主動輸入為限：搜尋條件、Tag、Custom Feed 連結、收藏連結及備註。
- 保留 `schemaVersion` 欄位，以便後續結構化時進行資料轉換。
- Dogfooding 結束後，依實際使用到的欄位再定義正式資料模型。

---

## 13. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR01 | Privacy | 不讀取 Threads 登入憑證 |
| NFR02 | Privacy | 不將個人資料傳送至外部伺服器 |
| NFR03 | Security | 僅允許經驗證的 Threads 連結作為搜尋及收藏入口 |
| NFR04 | Performance | 本機操作不依賴自建網路服務 |
| NFR05 | Compatibility | 優先支援 Chrome Desktop |
| NFR06 | Maintainability | 搜尋 URL 產生邏輯集中管理 |
| NFR07 | Portability | 個人設定可透過 JSON 備份 |
| NFR08 | Reliability | 無法搜尋時提供開啟 Threads 原生網站的替代操作 |
| NFR09 | Compliance | 不使用爬蟲或未公開 API |

---

## 14. Technical POC

正式開發前先驗證以下技術項目。

| ID | 驗證項目 | Expected Result |
|---|---|---|
| POC01 | 本機網頁執行 | 可直接開啟本機 HTML |
| POC02 | Threads 原生導航 | 可由本機網頁開啟 Threads |
| POC03 | 登入狀態延續 | 同一瀏覽器可沿用既有 Threads Session |
| POC04 | Keyword Search | 可傳遞搜尋關鍵字並開啟原生搜尋；確認可否指定「最新」排序 |
| POC05 | Topic Tag Search | 確認可直接導向指定 Topic Tag 的方式（Tag 頁面 URL 或以 Tag 名稱搜尋） |
| POC06 | Local Storage | 關閉並重開網頁後保留設定 |
| POC07 | Multi-tab Navigation | 確認連續執行不同搜尋的操作體驗 |
| POC08 | Custom Feed | 確認 Threads Web 可建立自訂動態，且其連結可由本機網頁直接開啟 |

若瀏覽器對 file:// 網頁的儲存或載入行為有限制，可使用本機 HTTP Static Server 提供靜態檔案，不代表建立業務 Backend。

---

## 15. MVP Milestones

| Milestone | Scope | Deliverable |
|---|---|---|
| M0 | Technical POC | 技術驗證報告 |
| M1 | Dashboard | 本機靜態網頁 |
| M2 | Find Jobs | 職缺搜尋與 Tag 捷徑 |
| M3 | Search Preferences | 常用搜尋與搜尋紀錄 |
| M4 | Find Talent | 人才搜尋介面 |
| M5 | Bookmarks | 本機收藏功能 |
| M6 | Dogfooding | 真實求職使用及問題紀錄 |
| M7 | MVP Review | 決定是否進入 Browser Extension 開發 |

M1 至 M3 完成後，即可開始真實求職使用，不必等待完整 MVP 開發完成。

---

## 16. Acceptance Criteria

| ID | 驗收項目 | Acceptance Criteria |
|---|---|---|
| AC01 | 本機執行 | 不依賴遠端自建服務即可開啟 |
| AC02 | 使用者登入 | 不提供獨立註冊及登入功能 |
| AC03 | Threads Session | 已登入的使用者可沿用原生登入狀態 |
| AC04 | Find Jobs | 可輸入關鍵字並開啟搜尋頁面 |
| AC05 | Find Talent | 可執行求職者相關搜尋 |
| AC06 | Topic Tags | 可透過主題捷徑執行搜尋 |
| AC07 | Saved Searches | 可新增、編輯及刪除常用搜尋 |
| AC08 | Persistence | 重開網頁後保留本機設定 |
| AC09 | Bookmarks | 可手動保存及開啟貼文連結 |
| AC10 | Privacy | 不讀取 Cookie、密碼或 Access Token |
| AC11 | Independence | 不需要 Backend、Database Server 或 AI API |
| AC12 | Regression | 不影響 Threads 原生操作 |

---

## 17. Product Validation｜產品價值驗證

### Dogfooding Strategy

由產品開發者使用本系統進行真實求職活動，記錄每次使用過程中遇到的問題。

| Metric | Measurement |
|---|---|
| Search Frequency | 每日使用搜尋功能次數 |
| Search Efficiency | 找到相關貼文所需操作步驟 |
| Relevant Opportunities | 每日找到的相關工作機會 |
| Saved Opportunities | 收藏的工作機會數量 |
| Contacted Opportunities | 實際聯繫的工作機會 |
| Application Conversion | 聯繫後進入應徵的比例 |
| Interview Conversion | 應徵後取得面試的比例 |
| Feature Usage | 哪些功能被重複使用 |
| User Friction | 哪些操作仍需要來回切換頁面 |

上述數據初期可由本人手動記錄，不建立 Analytics Server。

### MVP Exit Criteria

- 能實際用於日常求職。
- 能降低重複搜尋操作。
- 能發現具有價值的工作機會。
- 已辨識靜態網頁的操作限制。
- 已確認哪些功能值得透過 Extension 進一步改善。

---

## 18. Risks & Open Issues

| ID | Risk / Issue | Mitigation |
|---|---|---|
| R01 | Threads 原生搜尋 URL 改變 | 集中管理搜尋導航邏輯 |
| R02 | Topic Tag 搜尋方式尚未確認 | M0 實際驗證；無法直接導向時改以 Tag 名稱作為關鍵字搜尋 |
| R03 | 跨 Origin 無法直接取得貼文 | 初期使用原生搜尋頁面 |
| R04 | 使用者需在兩個頁面間切換 | 記錄操作痛點，作為 Extension 需求 |
| R05 | Local Storage 資料可能遺失 | 支援 JSON 備份 |
| R06 | 原生功能已足以滿足需求 | 透過 Dogfooding 驗證差異化 |
| R07 | Threads 平台政策限制 | 保持使用者主動操作，不進行自動擷取 |
| R08 | 搜尋結果不一定為有效職缺 | 保留原生內容，由使用者自行判斷 |
| R09 | Custom Feed 於 Web 版不可用或無固定連結 | 以 Tag 及 Keyword 搜尋為主要入口，Custom Feed 為輔助 |

---

## 19. Product Roadmap

| Phase | Product Form | Objective |
|---|---|---|
| Phase 0 | Technical POC | 驗證原生搜尋及登入延續 |
| Phase 1 | Local Static Web App | 支援本人實際求職 |
| Phase 2 | Browser Extension | 改善 Threads 站內操作體驗 |
| Phase 3 | Public MVP | 讓更多 Threads 使用者使用 |
| Phase 4 | Product Enhancement | 依真實需求擴充功能 |

是否進入下一階段，應由前一階段的產品驗證結果決定。

不預先承諾建立 Backend、AI Service 或獨立資料庫。

---

## 20. Product Summary

Threads Job Search 的核心價值，是改善既有社群求職與徵才活動，而非建立另一個求職生態系。

第一階段透過本機靜態網頁，使用 Threads 現有帳號與原生搜尋功能，讓產品開發者直接在真實求職情境中驗證需求。

以最低的技術成本，找到最有價值的使用者操作流程，再逐步發展為適合所有 Threads 使用者的求職與徵才輔助工具。

**Make job searching and recruiting easier on Threads.**
