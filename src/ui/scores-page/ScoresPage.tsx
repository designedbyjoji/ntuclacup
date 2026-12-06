import { useEffect, useRef, useState } from "react";
import { useLang, usePageTitle } from "@/i18n";
import { BRAND, pageTitle } from "../general/brand";
import { PresentsLink } from "../general/PresentsLink";
import Header from "../general/Header";
import PageBackground from "../general/PageBackground";
import MatchCard from "./MatchCard";
import RoundHeading from "./RoundHeading";
import { defaultRound, matchStatus, matchesOf, type Round } from "./data";
import { useAutoRefresh, useNow } from "./live";

/**
 * 「賽程戰績 › 即時比分」獨立頁面（/scores）
 * ─────────────────────────────────────────────────────────────
 * 標題旁 Switch 切換「小組」（小組賽 9 場）／「次輪」（四強、冠亞、季殿）；
 * 小組賽全部填完比分後，進頁預設顯示次輪。
 * ● 手機：一欄，照時間排。
 * ● 電腦：兩欄，左欄場地甲、右欄場地乙，同一時段排在同一列（場地乙休息那格留空）。
 * ● 這一輪已有比賽結束時，一進頁就捲到第一場還沒結束的比賽（比賽中或下一場）。
 * ● 比賽狀態每 15 秒依時間更新；網站有新版本（改了比分）會自動重新整理。
 * 賽程、比分都在 data.ts 改。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const TEXT = {
  zh: { title: "即時比分", list: "賽程與比分", courts: "*場地甲：靠近門口；場地乙：靠近馬路" },
  en: { title: "LIVE SCORES", list: "Schedule and scores", courts: "*Court A: by the entrance; Court B: by the road" },
};
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
const SCROLL_OFFSET = 96; // 自動捲到下一場時，上方留給 Header 的空間（px）
// ══════════════════════════════════════════════════════════════════

export default function ScoresPage() {
  const listRef = useRef<HTMLOListElement>(null);
  const { lang } = useLang();
  const t = TEXT[lang];
  const now = useNow();
  useAutoRefresh();
  const [round, setRound] = useState<Round>(() => defaultRound());
  const matches = matchesOf(round, now);
  const brand = BRAND[lang];
  usePageTitle({ zh: pageTitle("zh", TEXT.zh.title), en: pageTitle("en", "Live Scores") });

  // 已經有比賽打完 → 捲到第一場還沒填比分的比賽（還沒開打時停在頁面最上面）
  useEffect(() => {
    const next = matchesOf(defaultRound()).findIndex((m) => matchStatus(m) !== "final");
    if (next <= 0) return;
    const el = listRef.current?.children[next] as HTMLElement | undefined;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET });
  }, []);

  return (
    <>
      <Header />
      <main className="relative min-h-[100svh] bg-black">
        <PageBackground darken={BG_DARKEN} />

        <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8 lg:pt-[calc(80px+clamp(1rem,4svh,3rem))] lg:pb-[clamp(1rem,3svh,2rem)]">
          <RoundHeading title={t.title} round={round} onChange={setRound} note={t.courts} />

          <ol key={round} ref={listRef} aria-label={t.list} className="round-swap mt-8 sm:mt-12 grid gap-5 lg:mt-[clamp(1rem,3.5svh,3rem)] lg:grid-cols-2 lg:gap-x-8 lg:gap-y-6">
            {matches.map((m, i) => (
              <MatchCard key={i} match={m} now={now} className={m.court === "場地甲" ? "lg:col-start-1" : "lg:col-start-2"} />
            ))}
          </ol>

          <div className="mt-12 lg:mt-[clamp(1.5rem,4svh,3rem)]">
            <PresentsLink src={brand.presents} alt={brand.host} style={{ width: "clamp(140px, min(13vw, 22svh), 220px)" }} />
          </div>
        </div>
      </main>
      <style>{`
        @keyframes roundSwap { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .round-swap { animation: roundSwap 0.3s ease-out; }
        @media (prefers-reduced-motion: reduce) { .round-swap { animation: none; } }
      `}</style>
    </>
  );
}
