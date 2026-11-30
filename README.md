# KT Productions 舊網址轉址入口

這個獨立靜態站保留 `https://kt-productions.github.io/lanlan-pages/` 及其子頁入口，轉向正式網站 `https://lanlan.kanta.works/`。原 LanLan Pages 仍由 `kanta-works/lanlan-pages` 發布；本專案不含作品、表單、後端、分析追蹤或第三方套件。

## 轉址行為

- 只有 `/lanlan-pages`、`/lanlan-pages/` 及其子路徑會自動轉址，去掉舊前綴後保留 query 與 hash。
- 目的地固定為 `https://lanlan.kanta.works`。路徑、查詢參數不能指定其他網域。
- `location.replace()` 讓上一頁不再回到此轉址入口。這是瀏覽器端轉址，**不是 HTTP 301**；不執行 JavaScript 的程式或瀏覽器須使用頁面的手動連結。
- 首頁及四個既有子頁提供實際 HTML 檔；無 JavaScript 時仍可點選對應新頁，但不會自動帶入 query 或 hash。
- 根目錄 `404.html` 接續其他舊 LanLan 子路徑，初始 HTTP 仍是 404。其他未知根路徑不自動轉址，只顯示手動入口。

## 建置與驗證

需要 Node.js 22 以上，沒有相依套件，不需 `npm install`。

```sh
npm run build
npm test
node --check redirect.js
node --check scripts/build.mjs
node --check tests/redirect.test.mjs
```

`scripts/build.mjs` 產生根目錄 `index.html`、`404.html`、`lanlan-pages/` 下五個入口及 `.nojekyll`。修改頁面文字時編輯生成器再建置，不直接手改產生的 HTML；`redirect.js` 與 `style.css` 為手動維護的來源。建置只寫入明列檔案，不刪除其他內容。

測試涵蓋五頁路徑、無尾斜線、舊 `.html`、未知前綴、query／hash、編碼、dot segments、外站跳轉防護與無 JavaScript 連結；離線測試不代表 GitHub Pages 已發布。

## GitHub Pages 發布

1. 使用舊組織 `kt-productions`，只建立組織根站倉庫 `kt-productions/kt-productions.github.io`。**不要建立 `kt-productions/lanlan-pages`**，以免覆蓋舊倉庫導向新倉庫的轉址。
2. 將本專案來源與產生的 HTML 提交至 `main`。Pages 選擇 **Deploy from a branch → main → / (root)**；保留 `.nojekyll`。
3. 此根站不設定 Custom domain，也不新增 `CNAME`。`lanlan.kanta.works` 繼續綁在新組織的原站，現有 Cloudflare DNS 不因此變更。
4. 發布後驗證舊首頁、四個子頁、`admin/?view=revenue`、query／hash、無 JavaScript 手動連結、未知路徑，以及 `github.com/kt-productions/lanlan-pages` 是否仍轉向新倉庫。
5. 新入口 `https://kanta-works.github.io/lanlan-pages/` 繼續依原站設定導向 `https://lanlan.kanta.works/`。兩個 GitHub Pages 網址都作為入口，最後地址列顯示正式自訂網域。

GitHub 組織、倉庫與 Pages 的實際建立或部署狀態，須由雲端操作與驗證結果確認；此份來源本身不表示已發布。
