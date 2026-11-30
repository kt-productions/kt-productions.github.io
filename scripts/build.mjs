import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const destination = "https://lanlan.kanta.works";
const pages = [
  {
    file: "index.html",
    title: "KT Productions 網址入口",
    message: "這裡保留舊網站的連結入口。LanLan Pages 已使用新的正式網址。",
    target: "/",
    automatic: false,
  },
  {
    file: "404.html",
    title: "找不到這個頁面",
    message: "這個舊網址沒有對應的頁面。你可以使用下方連結前往 LanLan Pages。",
    target: "/",
    automatic: false,
  },
  {
    file: "lanlan-pages/index.html",
    title: "LanLan Pages 已搬家",
    message: "網站已使用新的正式網址，內容與服務入口請由新站開啟。",
    target: "/",
    automatic: true,
  },
  ...["commission", "progress", "admin", "artworks"].map((page) => ({
    file: `lanlan-pages/${page}/index.html`,
    title: "LanLan Pages 已搬家",
    message: "這個頁面已有新的正式網址。若未自動前往，請使用下方連結。",
    target: `/${page}/`,
    automatic: true,
  })),
];

function render(page) {
  const target = `${destination}${page.target}`;
  const canonical = page.automatic ? `\n    <link rel="canonical" href="${target}">` : "";
  return `<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${page.title}</title>${canonical}
    <link rel="stylesheet" href="/style.css">
    <script type="module" src="/redirect.js"></script>
  </head>
  <body>
    <main>
      <p class="label">KT PRODUCTIONS → KT WORKS</p>
      <h1>${page.title}</h1>
      <p id="redirect-status" role="status">${page.message}</p>
      <p class="destination"><a id="destination-link" href="${target}">前往 LanLan Pages${page.target === "/" ? "" : " 對應頁面"}</a></p>
      <noscript><p class="note">你的瀏覽器未啟用 JavaScript，請點選上方連結前往新網站。網址中的查詢條件與頁面位置不會自動帶入。</p></noscript>
      <p class="note">正式網站：<a href="${destination}/">lanlan.kanta.works</a></p>
    </main>
  </body>
</html>
`;
}

// 只寫入明列的輸出，不清空發布根目錄或任何其他資料夾。
for (const page of pages) {
  const output = path.join(root, page.file);
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, render(page), "utf8");
}
await writeFile(path.join(root, ".nojekyll"), "", "utf8");
console.log(`已產生 ${pages.length} 個入口與 .nojekyll。`);
