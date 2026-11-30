import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getRedirectTarget } from "../redirect.js";

const sourceOrigin = "https://kt-productions.github.io";
const targetOrigin = "https://lanlan.kanta.works";

test("舊根路徑與五個入口映射到正式網站", () => {
  const routes = [
    ["/lanlan-pages", "/"],
    ["/lanlan-pages/", "/"],
    ["/lanlan-pages/commission/", "/commission/"],
    ["/lanlan-pages/progress/", "/progress/"],
    ["/lanlan-pages/admin/", "/admin/"],
    ["/lanlan-pages/artworks/", "/artworks/"],
    ["/lanlan-pages/admin.html", "/admin.html"],
  ];
  for (const [from, to] of routes) {
    assert.equal(getRedirectTarget(`${sourceOrigin}${from}`), `${targetOrigin}${to}`);
  }
});

test("保留收益 query、重複參數、編碼與 hash", () => {
  const suffix = "/admin/?view=revenue&tag=a%2Fb&tag=%E4%BD%9C%E5%93%81#order%2Fdetail";
  assert.equal(
    getRedirectTarget(`${sourceOrigin}/lanlan-pages${suffix}`),
    `${targetOrigin}${suffix}`,
  );
});

test("未知 LanLan 子路徑由 404 頁接續，其他根路徑不自動轉址", () => {
  assert.equal(
    getRedirectTarget(`${sourceOrigin}/lanlan-pages/future/page?from=old#detail`),
    `${targetOrigin}/future/page?from=old#detail`,
  );
  for (const path of ["/", "/other/", "/lanlan-pages-other/", "/LANLAN-PAGES/", "/%6canlan-pages/"]) {
    assert.equal(getRedirectTarget(`${sourceOrigin}${path}`), null, path);
  }
});

test("雙斜線、反斜線、編碼及 query 不能改寫目的 origin", () => {
  const suffixes = [
    "//example.net/path",
    "/\\example.net/path",
    "/%2F%2Fexample.net/path",
    "/%5C%5Cexample.net/path",
    "/https://example.net/path",
    "/@example.net/path",
    "/?redirect=https://example.net/#//example.net",
  ];
  for (const suffix of suffixes) {
    const target = getRedirectTarget(`${sourceOrigin}/lanlan-pages${suffix}`);
    assert.ok(target, suffix);
    assert.equal(new URL(target).origin, targetOrigin, suffix);
  }
});

test("URL 正常化後越出舊前綴的 dot segments 不轉址", () => {
  for (const path of ["/lanlan-pages/../other/", "/lanlan-pages/%2e%2e/other/"]) {
    assert.equal(getRedirectTarget(`${sourceOrigin}${path}`), null);
  }
  assert.equal(
    getRedirectTarget(`${sourceOrigin}/lanlan-pages/admin/../commission/`),
    `${targetOrigin}/commission/`,
  );
});

test("已知頁的無 JavaScript 連結指向對應正式頁，靜態入口完整", async () => {
  for (const page of ["", "commission/", "progress/", "admin/", "artworks/"]) {
    const html = await readFile(new URL(`../lanlan-pages/${page}index.html`, import.meta.url), "utf8");
    assert.ok(html.includes(`id="destination-link" href="${targetOrigin}/${page}"`));
    assert.ok(html.includes("<noscript>"));
    assert.ok(html.includes('src="/redirect.js"'));
  }
  for (const file of ["index.html", "404.html"]) {
    const html = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    assert.ok(html.includes(`id="destination-link" href="${targetOrigin}/"`));
    assert.ok(html.includes("<noscript>"));
  }
  assert.equal(await readFile(new URL("../.nojekyll", import.meta.url), "utf8"), "");
});

test("瀏覽器入口使用 replace 並同步手動連結，非 LanLan 路徑不跳轉", async () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  try {
    for (const [index, pathname] of ["/lanlan-pages/admin/?view=revenue#summary", "/other/"].entries()) {
      const calls = [];
      const link = { href: `${targetOrigin}/` };
      const status = { textContent: "手動入口" };
      globalThis.window = {
        location: {
          href: `${sourceOrigin}${pathname}`,
          replace(value) { calls.push(value); },
        },
      };
      globalThis.document = {
        getElementById(id) {
          return id === "destination-link" ? link : id === "redirect-status" ? status : null;
        },
      };
      // 重新載入同一個實際模組，驗證頁面入口與純函式之間的接線。
      await import(`../redirect.js?browser-case=${index}`);
      if (index === 0) {
        const expected = `${targetOrigin}/admin/?view=revenue#summary`;
        assert.deepEqual(calls, [expected]);
        assert.equal(link.href, expected);
        assert.ok(status.textContent.includes("正在前往"));
      } else {
        assert.deepEqual(calls, []);
        assert.equal(link.href, `${targetOrigin}/`);
        assert.equal(status.textContent, "手動入口");
      }
    }
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});
