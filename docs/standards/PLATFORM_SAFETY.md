# Threads Job Search — Platform Safety & Technical Feasibility Guidelines

| 文件屬性 | 定義 |
| --- | --- |
| 版本 | v1.0.0 |
| 狀態 | Proposed — 待 Product Owner 核准 |
| 建議路徑 | `docs/standards/PLATFORM_SAFETY.md` |
| 適用範圍 | POC、MVP、正式產品、所有程式碼變更 |
| 規範層級 | Mandatory |
| 日期 | 2026-11-26 |

---

## 1. Purpose｜目的

Threads Job Search 的短期目標是讓 Threads 使用者更方便地求職與徵才，而非建立資料爬取、自動化社群操作或獨立人力銀行服務。

本規範要求所有功能在開發之前，同時評估技術可行性、平台相容性、帳號安全、平台政策、維護成本及失效替代方案。使用者帳號安全優先於功能完整性及交付時程。

本規範不代表 Meta 或 Chrome Web Store 已核准本產品，也不保證帳號不會被限制。所有尚未驗證的第三方行為均須標記為待驗證。

## 2. Normative Rules｜規範用語與優先順序

- **MUST / MUST NOT**：強制要求／禁止事項，違反即不得通過發布審查。
- **SHOULD**：建議要求；偏離時須記錄理由及影響。
- **MAY**：可選方案，不代表已獲平台授權。
- 若 PRD、User Story、開發指令與本規範衝突，應停止該項實作並提出決策需求，不得自行放寬限制。
- 平台正式條款及適用法律優先於本文件；政策不明確時，相關功能不得直接投入真實帳號測試。

## 3. Architecture Boundary｜架構界線

採用 Chrome Manifest V3 Browser Extension，以 Side Panel 作為主要介面，沿用現有 Threads 登入及原生網頁功能。

```mermaid
flowchart TD
    U[使用者] --> E[Extension Side Panel]
    E --> L[Chrome Local Storage]
    E --> N[使用者主動觸發原生導航]
    N --> T[Threads Native Web App]
    T --> S[原生登入、搜尋、發文及互動]
```

| 元件 | 責任 |
| --- | --- |
| Extension | 搜尋條件組合、捷徑、Tag 設定、收藏、進度及本機統計 |
| Threads | 認證、搜尋引擎、貼文、社群互動、原生發文 |
| Chrome Storage | 本機偏好、使用者手動輸入資料及工具使用紀錄 |

MVP 不建立業務 Backend、Database Server、OAuth、AI Service 或 Threads API Integration。Extension 不讀取原始貼文內容，不依賴 Threads DOM，也不接管登入。Threads 是外部應用，而非可任意操作的資料庫。

## 4. Platform Safety Requirements｜強制規範

以下全部為 P0，適用於前端、Service Worker、相依套件及任何背景程序。

| ID | 強制要求 | 驗證方式 |
| --- | --- | --- |
| PSR01 | 每次 Threads 搜尋須由使用者明確主動觸發 | UI 與事件流程測試 |
| PSR02 | 一次搜尋操作僅發起一次原生頁面導航 | 導航呼叫計數測試 |
| PSR03 | 禁止背景、排程或批次自動搜尋 | 原始碼與事件監聽審查 |
| PSR04 | 禁止自動重新整理 Threads 搜尋結果 | 原始碼審查 |
| PSR05 | 禁止自動滾動或自動載入更多貼文 | 原始碼審查 |
| PSR06 | 禁止自動擷取或批次儲存 Threads 貼文、帳號及社群資料 | 原始碼及資料流審查 |
| PSR07 | 禁止讀取 Cookie、Session Token、Access Token、帳號密碼 | Manifest、原始碼及儲存審查 |
| PSR08 | 禁止呼叫未公開 API、重放內部請求或攔截認證資訊 | 原始碼與 Network Audit |
| PSR09 | 禁止自動發文、留言、按讚、追蹤及私訊；最終提交須由使用者於 Threads 原生介面完成 | 手動驗收 |
| PSR10 | 禁止規避 CAPTCHA、登入驗證、頻率限制及其他平台保護 | 原始碼審查及流程驗收 |
| PSR11 | 平台限制、驗證或導航失敗時不得自動重試 | 失敗情境測試 |
| PSR12 | MVP 不依賴 Threads DOM、不注入 Content Script | Manifest 與原始碼審查 |
| PSR13 | 個人管理資料、統計與設定僅保存在本機，不傳送至第三方 | Storage 與 Network Audit |
| PSR14 | 停用或移除 Extension 後不得影響 Threads 原生使用 | 停用及移除測試 |
| PSR15 | 發現帳號安全異常時立即停止相關測試與操作 | Stop Conditions 驗收 |
| PSR16 | Extension 不直接向 Threads API 發送網路請求；只允許使用者觸發的原生導航 | Network Audit |
| PSR17 | 未經核准，不得擴大瀏覽器權限或引入第三方服務 | Manifest Diff 與依賴審查 |
| PSR18 | 不使用多帳號、代理伺服器、IP 切換或偽造瀏覽器資訊規避限制 | 架構與原始碼審查 |

原生 Threads 網頁本身在正常導航後產生的網路請求，不屬於 PSR16 所禁止的 Extension 直接請求。一次導航也不代表 Threads 只會產生一次 HTTP 請求。

## 5. Feature Feasibility & Risk Matrix｜功能風險矩陣

以下為設計層級的相對風險，並非實測封鎖機率。低風險不代表已獲平台許可。

| 功能 | 實作方式 | 可行性 | 相對風險 | 決策 |
| --- | --- | --- | --- | --- |
| Jobs / Talent Side Panel | Chrome 原生 API | 高 | 極低 | GO |
| Tag / Saved Searches | 本機 UI 與 Storage | 高 | 極低 | GO |
| 關鍵字組合與搜尋紀錄 | 本機邏輯 | 高 | 極低 | GO |
| 原生搜尋 | 使用者點擊、固定官方 URL | 高，待實測 | 低 | CONDITIONAL GO |
| 最新排序 | 候選 `filter=recent` | 待驗證 | 低 | POC |
| 原生 Topic Tag 搜尋 | 原生導航 | 待驗證 | 低 | POC；未確認前使用一般關鍵字 |
| 發文範本 | 本機文字編輯 | 高 | 極低 | GO |
| Web Intent | 原生 Composer 入口 | 待驗證 | 低 | POC |
| 收藏與應徵追蹤 | 手動輸入貼文 URL | 高 | 極低 | GO |
| JSON 匯入匯出 | 本機檔案操作 | 高 | 極低 | GO |
| 本機使用統計 | 僅記錄工具自身事件 | 高 | 極低 | GO |
| 取得目前頁面 URL | 必要且最小權限、使用者主動操作 | 待驗證 | 低 | 延後審查 |
| DOM 修改 | Content Script | 技術可行，易受改版影響 | 視用途而定 | MVP 排除 |
| DOM 貼文擷取 | 自動讀取網頁內容 | 不穩定 | 中高 | NO-GO |
| 背景搜尋及監控 | 自動化流程 | 不穩定 | 高 | NO-GO |
| Internal API | 未公開端點 | 不穩定 | 極高 | NO-GO |
| 自動社群互動 | 模擬或直接提交 | 技術可能 | 高 | NO-GO |
| 認證憑證存取 | Cookie / Token 操作 | 技術可能 | 極高 | NO-GO |

GO 代表可依規範開發，不代表已完成驗收。CONDITIONAL GO 及 POC 功能須先取得測試證據；NO-GO 不得以其他實作手段繞過。

## 6. Search & Publish Contracts｜搜尋與發文契約

### 6.1 Search

- 搜尋前在本機完成 Keyword 與 Intent Term 組合，顯示最終搜尋詞。
- Jobs 預設加入「徵才」，Talent 預設加入「求職」，使用者可修改或停用。
- 一次點擊僅執行一組搜尋；不得自動展開同義詞並執行多組導航。
- 候選網址：`https://www.threads.com/search?q={encodedQuery}`。
- `filter=recent` 為待驗證參數，不可假設有效。失效時改由使用者在原生介面選擇排序。
- 防止單次操作意外重複提交；不得將防重複機制宣稱為 Meta 安全頻率或規避封鎖手段。
- 不監測、爬取或自行判斷 Threads 搜尋結果。

### 6.2 Publish

- 候選 Web Intent：`https://www.threads.com/intent/post?text={encodedText}`，實際相容性待驗證。
- 預填文字前須讓使用者確認要交給 Threads 的內容；不得將私密備註、履歷資料或其他本機管理資料自動帶入 URL。
- 僅建議單一 Topic Tag，不假設文字參數能自動設定原生 Tag。
- Web Intent 不支援時，改由使用者主動複製文字並開啟 Threads。
- 最終發文必須由使用者在 Threads 原生介面確認與提交。

## 7. Browser Permissions｜最小權限

| 權限／設定 | MVP 決策 |
| --- | --- |
| `sidePanel` | 允許：主要介面 |
| `storage` | 允許：本機資料 |
| `tabs` | 預設不申請；建立或導航分頁不應因此擴大敏感 Tab 資訊存取 |
| `activeTab` | 預設不申請；未來若需主動收藏目前頁面，須另行審查觸發條件及可取得資料 |
| `host_permissions` | MVP 不需要 |
| `content_scripts` | MVP 不需要 |
| `scripting` | MVP 不需要 |
| `cookies` | 禁止 |
| `webRequest` | MVP 不需要 |
| `alarms` | MVP 不需要背景排程 |
| `debugger` | 禁止 |
| `<all_urls>` | 禁止 |

最小權限片段（非完整 Manifest，須與現有 Repository 整合）：

```json
{
  "manifest_version": 3,
  "name": "Threads Job Search",
  "version": "0.1.0",
  "permissions": ["sidePanel", "storage"],
  "side_panel": { "default_path": "sidepanel.html" }
}
```

新增任何權限前，須記錄對應需求、必要性、替代方案、資料存取範圍及審核結果。不為方便開發而預先申請廣泛權限。

## 8. Data & Security｜本機資料與安全

| ID | 要求 |
| --- | --- |
| SEC01 | 使用標準 URL parser 驗證 URL；僅允許 HTTPS |
| SEC02 | 精確比對 Allowed Host List，不接受字尾或包含字串比對 |
| SEC03 | 初始候選網域為 `www.threads.com`、`threads.net`；實際官方網域及轉址須經 POC 確認 |
| SEC04 | 收藏路徑須符合已驗證的 Threads 貼文格式，候選為 `/@username/post/{postId}` |
| SEC05 | 拒絕 URL 內的帳密、非預期 Port、非允許 scheme 或 host；搜尋網址由固定端點與編碼參數組成 |
| SEC06 | 使用純文字安全渲染標題、備註及搜尋詞，不使用未經處理的 `innerHTML` |
| SEC07 | JSON 匯入須驗證 Schema Version、型別、Enum、欄位長度及資料量；未知版本拒絕或經明確 Migration |
| SEC08 | 匯入先完整驗證並顯示摘要，經確認才更新；失敗不得破壞原有資料 |
| SEC09 | 本機儲存使用 `chrome.storage.local`，不得使用雲端同步或外部 Analytics |
| SEC10 | 統計僅記錄 Extension 自身操作；相關貼文由使用者手動標記，不監控 Threads 瀏覽行為 |
| SEC11 | 不保存 Threads 原始貼文、認證資料或私訊；收藏限使用者提供的 URL、名稱、備註與狀態 |
| SEC12 | 不載入遠端可執行程式碼；審查相依套件及 Extension CSP，避免不必要的外部請求 |
| SEC13 | 提供清除與本機匯出功能；告知匯出檔可能含個人求職資訊，不自動上傳 |

## 9. Technical POC & Safety Gate｜技術驗證

先執行靜態原始碼、Manifest、依賴及本機測試，再進行最小範圍的人工原生導航測試。不得透過大量請求或故意觸發平台限制來驗證封鎖門檻。

| ID | 驗證項目 | 通過條件 | 優先級 |
| --- | --- | --- | --- |
| POC-S01 | Manifest Audit | 無非必要權限，符合 §7 | P0 |
| POC-S02 | Network Audit | Extension 無直接 Threads API 或未核准外部請求 | P0 |
| POC-S03 | Background Audit | 無排程搜尋、自動刷新、自動擷取或重試 | P0 |
| POC-S04 | Authentication Audit | 無憑證讀取、儲存或傳送 | P0 |
| POC-S05 | Storage Audit | 資料僅存在本機，匯入不破壞原資料 | P0 |
| POC-S06 | Navigation | 單一使用者操作對應單一原生搜尋導航 | P0 |
| POC-S07 | Latest Sorting | 確認排序效果，或完成手動排序替代流程 | P0 |
| POC-S08 | Compose Intent | 開啟原生 Composer 或替代流程，無自動發布 | P1 |
| POC-S09 | Graceful Failure | 失敗情境不自動重試，提供明確人工替代流程 | P0 |
| POC-S10 | Disable / Uninstall | Threads 原生操作不受影響 | P0 |
| POC-S11 | Regression | 現有 Build 及原有測試通過，新增安全測試通過 | P0 |
| POC-S12 | Policy Review | 核對當期官方政策、記錄查閱日期與適用條款；無未處理的高風險疑義 | P0 |
| POC-S13 | URL / XSS / Import | 惡意 URL、HTML 文字、無效 JSON 等負向測試通過 | P0（對應功能交付時） |

### 測試方法

- **原始碼**：檢查 Manifest、Service Worker、UI、導航模組、Storage、所有請求與第三方依賴。
- **Network**：使用開發者工具分辨 Extension 與 Threads 原生頁面的請求來源；不保存含認證資訊的 HAR 或截圖。
- **自動化測試**：以 mock 驗證導航次數、錯誤流程、URL 驗證、匯入及資料保存，不對 Threads 執行壓力測試。
- **手動測試**：只驗證正常使用情境；任何帳號警告立即停止。
- 每個 POC 記錄 commit、測試日期、環境、預期結果、實際結果、證據及 PASS / FAIL / BLOCKED / NOT RUN。

## 10. Stop Conditions & Incident Response｜停止條件

出現以下任一事件，立即停止相關測試：

- Threads 異常活動警告、CAPTCHA、額外安全驗證或非預期登出。
- 頻率限制、功能限制、帳號停權或非預期拒絕存取。
- Extension 產生未預期的網路請求、重複導航或資料外傳。
- 平台政策更新導致現有功能合規性不明。

**處置流程**：停止操作 → 停用 Extension → 不自動重試 → 記錄不含憑證的必要資訊 → 檢查程式碼與政策 → 使用 Threads 官方支援或安全流程（如有需要） → Product Owner 核准後方可恢復測試。

不得以切換帳號、IP、User Agent 或其他方法規避平台限制。不要假設任何警告必然由 Extension 造成，須區分已知事實與可能原因。

因 MVP 不讀取 Threads DOM 或內部回應，無法保證自動偵測所有帳號警告；此階段由使用者人工辨識並停用 Extension。不得為自動偵測警告而擴大資料存取權限。

## 11. Requirement Review｜需求審查

每項功能在寫程式前 MUST 完成以下評估：

| 維度 | 審查問題 |
| --- | --- |
| Desirability | 是否改善真實求職或徵才流程？ |
| Feasibility | 技術實作路徑是否明確？是否需要 POC？ |
| Platform Compatibility | 是否使用已驗證的原生功能或官方支援方式？ |
| Account Safety | 是否增加異常行為、限制或封鎖風險？ |
| Compliance | 是否符合當期 Threads 與 Chrome 政策？ |
| Privacy | 是否取得或傳送非必要資料？ |
| Maintainability | 是否依賴易變動的 DOM、端點或參數？ |
| Cost | 是否引入非必要 Backend、AI 或外部服務？ |
| Fallback | 平台失效時是否能安全降級？ |
| Testability | 是否有明確驗收及負向測試？ |

決策：GO（可開發）、CONDITIONAL GO（先完成指定 POC 或補件）、NO-GO（不實作）、DEFERRED（延後）。重大帳號安全或合規疑慮不得以其他面向高分抵銷。

### Requirement Review Template

```text
- Requirement ID:
- User Story / Use Case:
- Proposed Implementation:
- Existing Modules / Data Flow Impact:
- Platform Dependency & Policy Evidence:
- Permission Changes:
- Account Safety Risk:
- Privacy Risk:
- Technical POC Required:
- Safe Fallback:
- Acceptance Criteria / Negative Tests:
- Decision: GO / CONDITIONAL GO / NO-GO / DEFERRED
- Evidence / Commit:
- Reviewer / Date:
```

## 12. Coding Agent Instructions｜開發代理規範

1. 開發前讀取本文件及 `docs/prd/PRD.md`。
2. 先確認 User Story、Use Case、Requirement ID，盤點現有程式碼、資料模型、權限與請求流程。
3. 不得假設第三方 URL、參數、API 或平台行為已驗證。
4. 先提出實作方案、安全風險、替代方案及測試計畫；遇到 NO-GO 或未知高風險項目停止該項開發。
5. 不新增 Scraper、Internal API、認證存取或背景自動化來補足功能缺口。
6. 不得自行放寬規範、提高權限或將資料送至外部服務。
7. 實作後執行 Build、原有及新增測試，檢查 Manifest Diff、Network、Storage 與相關 Acceptance Criteria。
8. 交付時列出實際完成事項、測試證據、未驗證事項及剩餘風險，不得以程式碼已完成宣稱平台安全已獲驗證。

## 13. Release Gates & Definition of Done｜發布門檻

| Gate | 必要條件 |
| --- | --- |
| G0 — Development | 需求審查完成，無 NO-GO 衝突 |
| G1 — Before Account Testing | Manifest、原始碼、認證、背景操作、資料流及政策審查通過；本機測試通過 |
| G2 — Personal Dogfooding | 對應 P0 安全 POC 通過；原生導航及替代流程實測；無未處理帳號異常 |
| G3 — Public MVP | 所有交付功能的安全與驗收測試通過；重新核對政策、Chrome Web Store 審核要求與隱私揭露 |

- [ ] PRD 與本規範一致
- [ ] 最小權限審查通過
- [ ] 無 Cookie / Token 存取
- [ ] 無自動搜尋、刷新、擷取、社群互動及重試
- [ ] 無未公開 API 或未核准外部請求
- [ ] 原生搜尋、排序替代及適用的發文流程通過驗收
- [ ] 本機資料及 URL 安全測試通過
- [ ] 停止條件及停用流程確認
- [ ] Build 與 Regression Tests 通過
- [ ] 政策證據、POC 結果、剩餘風險已記錄
- [ ] Product Owner 核准對應 Gate

P1 功能可延後，但不得繞過其對應安全驗收。尚未完成的檢查應標示 NOT RUN 或 BLOCKED，而非 PASS。

## 14. Policy References & Change Control｜政策及變更管理

以下為後續審查入口，不代表本文件製作時已重新核實全部條款：

- Threads Supplementary Terms of Use: https://help.instagram.com/769983657850450
- Meta Terms of Service: https://www.facebook.com/terms.php
- Meta Automated Data Collection Terms: https://www.facebook.com/legal/automated_data_collection_terms
- Chrome Web Store Program Policies: https://developer.chrome.com/docs/webstore/program-policies/
- Chrome Extension permissions: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions
- Chrome Side Panel API: https://developer.chrome.com/docs/extensions/reference/api/sidePanel

每次新增涉及 Threads 的整合功能、擴大權限、正式發布，或得知平台政策改變時，重新審查上述適用規範，記錄來源、查閱日期、相關條文及產品影響。若連結失效，透過官方網站尋找最新版；不得將無法確認的條款視為已允許。

本文件變更須經 Product Owner 核准，並同步修訂 PRD、測試及開發規範。不可將平台未封鎖某次測試視為長期許可。

## 15. Initial Status｜初始狀態

目前尚未直接審查現有 Repository、Manifest、Service Worker、Network Request 或實際登入帳號。既有 Extension 可 Build 且通過五項測試的資訊來自先前使用者提供的 Review，並非本次重新執行的結果。

最新排序、原生 Topic Tag 導航、Web Intent、正式網域及平台政策皆須依 POC 與政策審查確認。現階段所有 Safety Gate 均尚未驗收。本規範的風險分級、權限白名單及停止條件為保守設計決策，而非 Meta 公布的封鎖概率或保證。

下一項開發任務：Platform Safety & Technical Feasibility Audit（先審查，不新增功能）。

**Account Safety First. Convenience without unauthorized automation.**
