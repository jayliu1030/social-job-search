// Static safety checks (PLATFORM_SAFETY §7, §12; audit F-01…F-08).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, "dist/manifest.json"), "utf8"));

function files(dir, exts) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p, exts));
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out;
}

test("manifest permissions are exactly sidePanel + storage", () => {
  assert.deepEqual([...manifest.permissions].sort(), ["sidePanel", "storage"]);
  for (const k of ["host_permissions", "optional_permissions", "optional_host_permissions", "content_scripts",
    "externally_connectable", "web_accessible_resources", "declarative_net_request"]) {
    assert.equal(k in manifest, false, `manifest must not declare ${k}`);
  }
  assert.equal(manifest.manifest_version, 3);
});

test("no remote code, network, page access or timers in source", () => {
  const banned = [
    /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\.innerHTML/, /outerHTML/,
    /insertAdjacentHTML/, /document\.write/, /\beval\s*\(/, /new Function/, /setInterval/, /setTimeout/,
    /chrome\.cookies/, /chrome\.scripting/, /executeScript/, /tabs\.update/, /tabs\.query/, /chrome\.history/,
    /chrome\.webRequest/, /chrome\.alarms/, /storage\.sync/, /<script[^>]+src=["']https?:/i,
  ];
  const srcs = [...files(join(root, "src"), [".ts"]), ...files(join(root, "static"), [".html", ".js", ".css", ".json"])];
  assert.ok(srcs.length > 5);
  for (const f of srcs) {
    const text = readFileSync(f, "utf8");
    for (const re of banned) assert.equal(re.test(text), false, `${f} matches ${re}`);
  }
});

test("only threads.ts builds Threads URLs", () => {
  for (const f of files(join(root, "src"), [".ts"])) {
    if (f.endsWith("lib/threads.ts")) continue;
    assert.equal(/threads\.(com|net)/.test(readFileSync(f, "utf8")), false, f);
  }
});

test("only navigation is chrome.tabs.create through the navigator", () => {
  const text = readFileSync(join(root, "src/sidepanel.ts"), "utf8");
  assert.equal((text.match(/chrome\.tabs\./g) ?? []).length, 1);
  assert.match(text, /createNavigator\(\(url\) => chrome\.tabs\.create\(\{ url, active: true \}\)\)/);
});
