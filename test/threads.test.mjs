import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSearchUrl, isThreadsUrl, THREADS_SEARCH_HOME } from "../dist/lib/threads.js";

test("search URL encodes query and candidate params", () => {
  const u = new URL(buildSearchUrl("前端 徵才", true));
  assert.equal(u.origin, "https://www.threads.com");
  assert.equal(u.pathname, "/search");
  assert.equal(u.searchParams.get("q"), "前端 徵才");
  assert.equal(u.searchParams.get("serp_type"), "default");
  assert.equal(u.searchParams.get("filter"), "recent");
});

test("filter omitted when not recent", () => {
  assert.equal(new URL(buildSearchUrl("PM", false)).searchParams.has("filter"), false);
});

test("special characters cannot inject params", () => {
  const u = new URL(buildSearchUrl("a&filter=x#frag?b=1", false));
  assert.equal(u.searchParams.get("q"), "a&filter=x#frag?b=1");
  assert.equal(u.searchParams.has("filter"), false);
  assert.equal(u.hash, "");
});

test("empty query throws", () => {
  assert.throws(() => buildSearchUrl("   ", true));
});

test("isThreadsUrl allow-list", () => {
  assert.ok(isThreadsUrl(buildSearchUrl("x", true)));
  assert.ok(isThreadsUrl(THREADS_SEARCH_HOME));
  assert.ok(isThreadsUrl("https://threads.net/search"));
  for (const bad of [
    "http://www.threads.com/search",
    "https://evil.com/?u=threads.com",
    "https://www.threads.com.evil.com/",
    "https://user:pw@www.threads.com/",
    "https://www.threads.com:8443/",
    "javascript:alert(1)",
    "",
    undefined,
    "not a url",
  ]) assert.equal(isThreadsUrl(bad), false, String(bad));
});
