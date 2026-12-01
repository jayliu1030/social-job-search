import { test } from "node:test";
import assert from "node:assert/strict";
import { createNavigator } from "../dist/lib/navigation.js";

const URL1 = "https://www.threads.com/search?q=a&serp_type=default";
const URL2 = "https://www.threads.com/search?q=b&serp_type=default";

test("one navigation per action", async () => {
  const calls = [];
  const nav = createNavigator(async (u) => calls.push(u));
  assert.deepEqual(await nav(URL1), { status: "opened" });
  assert.deepEqual(calls, [URL1]);
});

test("ignores calls while in flight", async () => {
  let release;
  const calls = [];
  const nav = createNavigator((u) => { calls.push(u); return new Promise((r) => (release = r)); });
  const first = nav(URL1);
  assert.deepEqual(await nav(URL2), { status: "ignored", reason: "in-flight" });
  release();
  assert.equal((await first).status, "opened");
  assert.equal(calls.length, 1);
});

test("same URL within window is a duplicate; after window it opens", async () => {
  let t = 0;
  const calls = [];
  const nav = createNavigator(async (u) => calls.push(u), { now: () => t });
  await nav(URL1);
  t = 500;
  assert.deepEqual(await nav(URL1), { status: "ignored", reason: "duplicate" });
  assert.equal((await nav(URL2)).status, "opened");
  t = 5000;
  assert.equal((await nav(URL1)).status, "opened");
  assert.equal(calls.length, 3);
});

test("failure returns error and never retries", async () => {
  let n = 0;
  const nav = createNavigator(async () => { n++; throw new Error("boom"); });
  assert.deepEqual(await nav(URL1), { status: "error", message: "boom" });
  assert.equal(n, 1);
});

test("non-Threads URL is blocked without opening", async () => {
  let n = 0;
  const nav = createNavigator(async () => { n++; });
  assert.equal((await nav("https://example.com/")).status, "error");
  assert.equal(n, 0);
});
