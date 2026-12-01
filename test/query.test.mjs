import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFinalQuery, tokenize } from "../dist/lib/query.js";

test("D-02 order keyword → tag → intent", () => {
  assert.equal(buildFinalQuery({ keyword: "前端", tag: "遠端工作", intent: "徵才" }), "前端 遠端工作 徵才");
});

test("D-02 whole-query dedupe keeps first occurrence", () => {
  assert.equal(buildFinalQuery({ keyword: "徵才 前端", tag: "徵才", intent: "徵才" }), "徵才 前端");
  assert.equal(buildFinalQuery({ keyword: "AI", tag: "AI", intent: "徵才" }), "AI 徵才");
});

test("Latin compare is case-insensitive, original spelling kept", () => {
  assert.equal(buildFinalQuery({ keyword: "pm", tag: "PM", intent: "徵才" }), "pm 徵才");
});

test("full-width letters are not folded or equated", () => {
  assert.equal(buildFinalQuery({ keyword: "ＰＭ", tag: "PM" }), "ＰＭ PM");
});

test("no Chinese tokenization: substrings are not duplicates", () => {
  assert.equal(buildFinalQuery({ keyword: "產品經理", tag: "產品" }), "產品經理 產品");
});

test("U+3000 and mixed whitespace split tokens", () => {
  assert.deepEqual(tokenize("前端　 後端\t\nAI"), ["前端", "後端", "AI"]);
  assert.equal(buildFinalQuery({ keyword: "  前端　　後端  " }), "前端 後端");
});

test("leading # on tag is stripped", () => {
  assert.equal(buildFinalQuery({ tag: "#新創" }), "新創");
});

test("empty inputs → empty query", () => {
  assert.equal(buildFinalQuery({}), "");
  assert.equal(buildFinalQuery({ keyword: "  ", tag: "", intent: "" }), "");
});
