const LEGACY_PREFIX = "/lanlan-pages";
const DESTINATION_ORIGIN = "https://lanlan.kanta.works";

/** 只接受原 LanLan 網址前綴；不把 query、hash 或相對路徑當成目的主機。 */
export function getRedirectTarget(sourceHref) {
  const source = new URL(sourceHref);
  if (
    source.pathname !== LEGACY_PREFIX &&
    !source.pathname.startsWith(`${LEGACY_PREFIX}/`)
  ) {
    return null;
  }

  const target = new URL(`${DESTINATION_ORIGIN}/`);
  // 必須分別設定 URL 元件：new URL(suffix, base) 會將 //host 解讀成外站。
  // 保留編碼，不解碼 pathname，避免改變原網址的路徑界線。
  target.pathname = source.pathname.slice(LEGACY_PREFIX.length) || "/";
  target.search = source.search;
  target.hash = source.hash;
  if (target.origin !== DESTINATION_ORIGIN) {
    throw new Error("轉址目的地不符合固定網域。");
  }
  return target.href;
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const target = getRedirectTarget(window.location.href);
  if (target) {
    const link = document.getElementById("destination-link");
    if (link) link.href = target;
    const status = document.getElementById("redirect-status");
    if (status) status.textContent = "正在前往 LanLan Pages 的新網址…";
    // replace 避免上一頁再次回到舊轉址入口；失敗時仍保留可點選的連結。
    window.location.replace(target);
  }
}
