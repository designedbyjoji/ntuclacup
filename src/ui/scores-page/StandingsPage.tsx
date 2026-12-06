import { useState } from "react";
import { useLang, usePageTitle } from "@/i18n";
import { BRAND, pageTitle } from "../general/brand";
import { PresentsLink } from "../general/PresentsLink";
import Header from "../general/Header";
import PageBackground from "../general/PageBackground";
import StandingsCard from "./StandingsCard";
import RoundHeading from "./RoundHeading";
import { defaultRound, type Round } from "./data";
import { useAutoRefresh, useNow } from "./live";

/**
 * 「賽程戰績 › 球隊戰績」獨立頁面（/standings）
 * ─────────────────────────────────────────────────────────────
 * 標題旁 Switch 切換「小組」／「次輪」（小組賽全部填完比分後，預設顯示次輪）
 * 左：小組＝各組戰績表（A／B／C 組切換）；次輪＝冠亞季殿（戰績都由 data.ts 的比分自動計算）
 * 右：黑底＋Logo
 * 電腦版：整頁剛好一個畫面高（同賽制規則頁）；手機：上下排。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const TEXT = {
  zh: { title: "球隊戰績" },
  en: { title: "STANDINGS" },
};
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
// ══════════════════════════════════════════════════════════════════

export default function StandingsPage() {
  const { lang } = useLang();
  const t = TEXT[lang];
  const brand = BRAND[lang];
  const now = useNow();
  useAutoRefresh();
  const [round, setRound] = useState<Round>(() => defaultRound());
  usePageTitle({ zh: pageTitle("zh", TEXT.zh.title), en: pageTitle("en", "Standings") });

  return (
    <>
      <Header />
      <main className="relative min-h-[100svh] bg-black lg:flex lg:h-[100svh] lg:min-h-[620px] lg:flex-col">
        <PageBackground darken={BG_DARKEN} />

        <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:pt-[calc(80px+clamp(1rem,4svh,3rem))] lg:pb-[clamp(1rem,3svh,2rem)]">
          <RoundHeading title={t.title} round={round} onChange={setRound} />

          <div className="mt-8 sm:mt-12 grid gap-6 lg:mt-[clamp(1rem,3.5svh,3rem)] lg:min-h-0 lg:flex-1 lg:gap-9 lg:grid-cols-[1.42fr_1fr]">
            <StandingsCard round={round} now={now} />
            <div className="flex items-center justify-center rounded-[1.75rem] bg-black px-8 py-10 lg:min-h-0 lg:py-0">
              <img src={brand.logo} alt={brand.name} draggable={false} className="block h-auto max-h-[70%] w-[min(70%,380px)] select-none object-contain" />
            </div>
          </div>

          <div className="mt-12 lg:mt-[clamp(0.75rem,2.5svh,2rem)]">
            <PresentsLink src={brand.presents} alt={brand.host} style={{ width: "clamp(140px, min(13vw, 22svh), 220px)" }} />
          </div>
        </div>
      </main>
    </>
  );
}
