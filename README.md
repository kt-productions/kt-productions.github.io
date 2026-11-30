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

## 已發布與驗收（2026-12-01）

免費組織及本倉庫已建立，首次 [Pages 部署](https://github.com/kt-productions/kt-productions.github.io/actions/runs/46529774992) 於台灣時間 06:43 成功，發布版本為 `f964fc5`。Pages 已確認使用 `main` 根目錄、啟用 HTTPS，且未設定自訂網域。

- HTTP 驗證：舊五頁含尾斜線均為 200，無尾斜線會先補斜線；JS／CSS 回應及內容正確。新 Pages 五頁均以 301 導向正式網域的對應頁（200）。
- Chrome 實測：舊五頁、無尾斜線首頁及舊 `admin.html` 都到達正式對應頁，保留 query／hash；新首頁與收益頁入口亦正常。非 LanLan 的未知根路徑停留在手動入口。
- 舊 GitHub 倉庫連結仍轉向 `kanta-works/lanlan-pages`。七項離線測試、建置及語法檢查通過；無 JavaScript 連結已核對產出，未做實機停用 JavaScript 的測試。

本次驗收未送出委託、上傳附件或傳送通知，也未重新驗收登入及後端業務流程。
