import { useEffect, useState } from "react";

/**
 * 比賽當天的「即時」小工具
 * ─────────────────────────────────────────────────────────────
 * useNow：每隔一段時間更新現在時間 → 比賽狀態（未開打／比賽中／已結束）跟著自動切換。
 * useAutoRefresh：每隔一段時間檢查網站有沒有新版本（你在 GitHub 改了比分、Vercel 部署好），
 *                 有的話自動重新整理，觀眾不用自己按重新整理就看得到新比分。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const NOW_TICK_MS = 15_000;       // 多久重算一次比賽狀態（毫秒）
const REFRESH_CHECK_MS = 30_000;  // 多久檢查一次網站有沒有新版本（毫秒）
// ══════════════════════════════════════════════════════════════════

export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), NOW_TICK_MS);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** 正式網站上：比對首頁 HTML 裡的主程式檔名（每次部署都會變），變了就重新整理 */
export function useAutoRefresh() {
  useEffect(() => {
    const current = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')?.getAttribute("src");
    if (!current) return; // 開發模式（npm run dev）沒有打包檔，不檢查

    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const html = await (await fetch("/", { cache: "no-store" })).text();
        const latest = html.match(/<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+)"/)?.[1]
          ?? html.match(/<script[^>]+src="([^"]*\/assets\/[^"]+)"[^>]*type="module"/)?.[1];
        if (latest && latest !== current) window.location.reload();
      } catch {
        // 網路不穩：下次再試
      }
    };

    const id = window.setInterval(check, REFRESH_CHECK_MS);
    document.addEventListener("visibilitychange", check); // 切回這個分頁時馬上檢查一次
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
}
