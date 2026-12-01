/**
 * Side panel UI (PRD v0.3 F01–F05, D-S1).
 * - Tags, saved and recent searches only LOAD conditions; navigation happens only on an explicit 搜尋 click.
 * - Every navigation opens a new tab (managed-tab reuse is deferred). No tab is ever read or overwritten.
 * - DOM is built with createElement/textContent only.
 */

import { MODE_LABEL, MODES, TAG_CATEGORIES, type Mode } from "./lib/presets.js";
import {
  finalQueryOf, loadPrefs, newId, pushHistory, savePrefs, specKey,
  type Prefs, type SearchSpec,
} from "./lib/storage.js";
import { buildSearchUrl, THREADS_SEARCH_HOME } from "./lib/threads.js";
import { createNavigator } from "./lib/navigation.js";
import { buildFinalQuery } from "./lib/query.js";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  keyword: $<HTMLInputElement>("keyword"),
  intentEnabled: $<HTMLInputElement>("intent-enabled"),
  intentTerm: $<HTMLInputElement>("intent-term"),
  recent: $<HTMLInputElement>("opt-recent"),
  previewQuery: $("preview-query"),
  previewMeta: $("preview-meta"),
  searchBtn: $<HTMLButtonElement>("search-btn"),
  saveBtn: $<HTMLButtonElement>("save-search"),
  navError: $("nav-error"),
  navErrorMsg: $("nav-error-msg"),
  fallback: $<HTMLAnchorElement>("fallback-link"),
  tagGroups: $("tag-groups"),
  customTag: $<HTMLInputElement>("custom-tag"),
  savedList: $("saved-list"),
  savedEmpty: $("saved-empty"),
  historyList: $("history-list"),
  historyEmpty: $("history-empty"),
};

const navigate = createNavigator((url) => chrome.tabs.create({ url, active: true }));

let prefs: Prefs;
let form: SearchSpec;

function formFromPrefs(mode: Mode, keyword = "", tag = ""): SearchSpec {
  const i = prefs.intents[mode];
  return { mode, keyword, tag, intent: i.term, intentEnabled: i.enabled, sortRecent: prefs.recentOnly };
}

function persist(): void {
  void savePrefs(prefs);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, text?: string) {
  const node = Object.assign(document.createElement(tag), props);
  if (text !== undefined) node.textContent = text;
  return node;
}

function sortLabel(recent: boolean): string {
  return recent ? "最新排序（待驗證）" : "Threads 預設排序";
}

// ---------- Render ----------

function render(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-mode]")) {
    b.setAttribute("aria-selected", String(b.dataset.mode === form.mode));
  }
  if (document.activeElement !== els.keyword) els.keyword.value = form.keyword;
  if (document.activeElement !== els.intentTerm) els.intentTerm.value = form.intent;
  els.intentEnabled.checked = form.intentEnabled;
  els.intentTerm.disabled = !form.intentEnabled;
  els.recent.checked = form.sortRecent;
  renderPreview();
  renderTags();
  renderSaved();
  renderHistory();
}

function renderPreview(): void {
  const q = finalQueryOf(form);
  els.previewQuery.textContent = q || "（請輸入關鍵字、選擇 Tag 或啟用意圖詞）";
  els.previewQuery.classList.toggle("empty-q", !q);
  const meta = [MODE_LABEL[form.mode], sortLabel(form.sortRecent)];
  if (form.tag) meta.splice(1, 0, `Tag：#${form.tag}`);
  els.previewMeta.textContent = meta.join(" · ");
  els.searchBtn.disabled = !q;
  els.saveBtn.disabled = !q;
}

function chip(label: string, pressed: boolean, onClick: () => void, onRemove?: () => void): HTMLElement {
  const b = el("button", { type: "button", className: "chip" }, `#${label}`);
  b.setAttribute("aria-pressed", String(pressed));
  b.addEventListener("click", onClick);
  if (onRemove) {
    const x = el("span", { className: "x", title: "移除自訂 Tag" }, "×");
    x.setAttribute("role", "button");
    x.setAttribute("aria-label", `移除 ${label}`);
    x.addEventListener("click", (e) => {
      e.stopPropagation();
      onRemove();
    });
    b.append(x);
  }
  return b;
}

function sameTerm(a: string, b: string): boolean {
  if (!b.trim()) return false;
  return buildFinalQuery({ keyword: a, tag: b }) === buildFinalQuery({ keyword: a });
}

function toggleTag(t: string): void {
  form.tag = form.tag === t ? "" : t;
  render();
}

function renderTags(): void {
  els.tagGroups.replaceChildren();
  const groups: { label: string; tags: string[]; custom?: boolean }[] = TAG_CATEGORIES
    .filter((c) => c.modes.includes(form.mode))
    .map((c) => ({ label: c.label, tags: c.tags }));
  const custom = prefs.customTags[form.mode];
  if (custom.length) groups.push({ label: "自訂", tags: custom, custom: true });

  for (const g of groups) {
    const wrap = el("div", { className: "tag-group" });
    wrap.append(el("div", { className: "tag-group-label" }, g.label));
    const chips = el("div", { className: "chips" });
    for (const t of g.tags) {
      // Hide a tag that only repeats the active intent term (it would be deduped anyway),
      // unless it is currently selected so the user can still deselect it.
      if (sameTerm(t, form.intent) && form.intentEnabled && form.tag !== t) continue;
      chips.append(
        chip(t, form.tag === t, () => toggleTag(t), g.custom ? () => {
          prefs.customTags[form.mode] = custom.filter((x) => x !== t);
          if (form.tag === t) form.tag = "";
          persist();
          render();
        } : undefined),
      );
    }
    wrap.append(chips);
    els.tagGroups.append(wrap);
  }
}

function rowFor(spec: SearchSpec, onDelete?: () => void): HTMLLIElement {
  const li = el("li");
  const q = finalQueryOf(spec);
  const load = el("button", { type: "button", className: "load", title: `載入條件：${q}` });
  load.append(el("span", { className: "badge" }, MODE_LABEL[spec.mode]));
  if (spec.sortRecent) load.append(el("span", { className: "badge" }, "最新"));
  load.append(document.createTextNode(q));
  load.addEventListener("click", () => {
    form = { ...spec };
    hideError();
    render();
  });
  const go = el("button", { type: "button", className: "go", title: `搜尋：${q}` }, "搜尋");
  go.addEventListener("click", () => void runSearch(spec));
  li.append(load, go);
  if (onDelete) {
    const del = el("button", { type: "button", className: "del", title: "刪除" }, "×");
    del.setAttribute("aria-label", `刪除 ${q}`);
    del.addEventListener("click", onDelete);
    li.append(del);
  }
  return li;
}

function renderSaved(): void {
  els.savedList.replaceChildren(
    ...prefs.savedSearches.map((s) =>
      rowFor(s, () => {
        prefs.savedSearches = prefs.savedSearches.filter((x) => x.id !== s.id);
        persist();
        render();
      }),
    ),
  );
  els.savedEmpty.hidden = prefs.savedSearches.length > 0;
}

function renderHistory(): void {
  els.historyList.replaceChildren(...prefs.history.map((h) => rowFor(h)));
  els.historyEmpty.hidden = prefs.history.length > 0;
}

// ---------- Actions ----------

function hideError(): void {
  els.navError.hidden = true;
}

function showError(message: string): void {
  els.navErrorMsg.textContent = `無法開啟分頁：${message}。`;
  els.fallback.href = THREADS_SEARCH_HOME;
  els.navError.hidden = false;
}

async function runSearch(spec: SearchSpec): Promise<void> {
  hideError();
  const q = finalQueryOf(spec);
  if (!q) return;
  let url: string;
  try {
    url = buildSearchUrl(q, spec.sortRecent);
  } catch (e) {
    showError(e instanceof Error ? e.message : String(e));
    return;
  }
  const result = await navigate(url);
  if (result.status === "error") {
    showError(result.message);
    return;
  }
  if (result.status === "opened") {
    pushHistory(prefs, { ...spec });
    persist();
    renderHistory();
  }
}

function bind(): void {
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-mode]")) {
    b.addEventListener("click", () => {
      const mode = b.dataset.mode as Mode;
      if (!MODES.includes(mode) || mode === form.mode) return;
      prefs.mode = mode;
      persist();
      form = formFromPrefs(mode, form.keyword);
      hideError();
      render();
    });
  }

  els.keyword.addEventListener("input", () => {
    form.keyword = els.keyword.value;
    renderPreview();
  });

  els.intentEnabled.addEventListener("change", () => {
    form.intentEnabled = els.intentEnabled.checked;
    prefs.intents[form.mode] = { term: form.intent, enabled: form.intentEnabled };
    persist();
    render();
  });

  els.intentTerm.addEventListener("input", () => {
    form.intent = els.intentTerm.value.trim();
    prefs.intents[form.mode] = { term: form.intent, enabled: form.intentEnabled };
    persist();
    renderPreview();
    renderTags();
  });

  els.recent.addEventListener("change", () => {
    form.sortRecent = els.recent.checked;
    prefs.recentOnly = form.sortRecent;
    persist();
    renderPreview();
  });

  $<HTMLFormElement>("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    form.keyword = els.keyword.value;
    void runSearch({ ...form });
  });

  els.saveBtn.addEventListener("click", () => {
    if (!finalQueryOf(form)) return;
    const key = specKey(form);
    if (prefs.savedSearches.some((s) => specKey(s) === key)) return;
    prefs.savedSearches.unshift({ ...form, id: newId(), createdAt: Date.now() });
    persist();
    renderSaved();
  });

  $<HTMLButtonElement>("clear-form").addEventListener("click", () => {
    form = formFromPrefs(form.mode);
    hideError();
    render();
  });

  $<HTMLButtonElement>("clear-history").addEventListener("click", () => {
    prefs.history = [];
    persist();
    renderHistory();
  });

  $<HTMLFormElement>("custom-tag-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = els.customTag.value.trim().replace(/^#/, "").replace(/[\s　]+/gu, "");
    if (!t) return;
    const list = prefs.customTags[form.mode];
    if (!list.includes(t)) list.push(t);
    els.customTag.value = "";
    persist();
    renderTags();
  });
}

async function init(): Promise<void> {
  prefs = await loadPrefs();
  form = formFromPrefs(prefs.mode);
  bind();
  render();
}

void init();
