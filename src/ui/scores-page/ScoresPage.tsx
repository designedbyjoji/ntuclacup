import { useEffect, useRef } from "react";
import { useLang, usePageTitle } from "@/i18n";
import { BRAND, pageTitle } from "../general/brand";
import { PresentsLink } from "../general/PresentsLink";
import Header from "../general/Header";
import PageBackground from "../general/PageBackground";
import MatchCard from "./MatchCard";
import StandingsCard from "./StandingsCard";
import { MATCHES } from "./data";
import { delaFont } from "../rules-page/shared";

/**
 * 「完整比分」獨立頁面（/scores）
 * ─────────────────────────────────────────────────────────────
 * 左：全部賽程對戰卡（電腦版在欄內捲動，進頁時自動捲到下一場還沒打的比賽）
 * 右上：小組戰績表（A／B／C 組切換）
 * 右下：黑底＋Logo
 * 賽程、分組、比分都在 data.ts 改。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const TEXT = {
  zh: { title: "完整比分", list: "賽程與比分" },
  en: { title: "SCORES", list: "Schedule and scores" },
};
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
// ══════════════════════════════════════════════════════════════════

export default function ScoresPage() {
  const listRef = useRef<HTMLOListElement>(null);
  const { lang } = useLang();
  const t = TEXT[lang];
  const brand = BRAND[lang];
  usePageTitle({ zh: pageTitle("zh", TEXT.zh.title), en: pageTitle("en", "Scores") });

  // 電腦版：清單在欄內捲動 → 一進頁就捲到第一場還沒填比分的比賽
  useEffect(() => {
    const list = listRef.current;
    const next = MATCHES.findIndex((m) => !m.score);
    if (!list || next <= 0 || list.scrollHeight <= list.clientHeight) return;
    const el = list.children[next] as HTMLElement | undefined;
    if (el) list.scrollTop = el.offsetTop - list.offsetTop;
  }, []);

  return (
    <>
      <Header />
      {/* 電腦版：整頁剛好一個畫面高；左邊賽程在欄內捲動（太矮的螢幕最低 620px，超過才捲） */}
      <main className="relative min-h-[100svh] bg-black lg:flex lg:h-[100svh] lg:min-h-[620px] lg:flex-col">
        <PageBackground darken={BG_DARKEN} />

        <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:pt-[calc(80px+clamp(1rem,4svh,3rem))] lg:pb-[clamp(1rem,3svh,2rem)]">
          <h1 className="text-white" style={{ fontFamily: delaFont, fontSize: "clamp(2rem, min(4.3vw, 7.5svh), 4.4rem)", letterSpacing: "0.04em", lineHeight: 1.2 }}>
            {t.title}
          </h1>

          <div className="mt-8 sm:mt-12 grid gap-6 lg:mt-[clamp(1rem,3.5svh,3rem)] lg:min-h-0 lg:flex-1 lg:gap-8 lg:grid-cols-[1.1fr_1fr]">
            {/* ── 左：賽程 ── */}
            <ol
              ref={listRef}
              aria-label={t.list}
              className="scores-list flex flex-col gap-5 lg:min-h-0 lg:overflow-y-auto lg:pr-1"
            >
              {MATCHES.map((m, i) => <MatchCard key={i} match={m} />)}
            </ol>

            {/* ── 右：戰績表＋Logo ── */}
            <div className="grid gap-6 lg:min-h-0 lg:grid-rows-[2.2fr_1fr] lg:gap-8">
              <StandingsCard />
              <div className="flex items-center justify-center rounded-[1.75rem] bg-black px-8 py-10 lg:min-h-0 lg:py-0">
                <img src={brand.logo} alt={brand.name} draggable={false} className="block h-auto max-h-[70%] w-[min(62%,360px)] select-none object-contain" />
              </div>
            </div>
          </div>

          <div className="mt-12 lg:mt-[clamp(0.75rem,2.5svh,2rem)]">
            <PresentsLink src={brand.presents} alt={brand.host} style={{ width: "clamp(140px, min(13vw, 22svh), 220px)" }} />
          </div>
        </div>
      </main>

      {/* 捲軸：細、半透明白 */}
      <style>{`
        .scores-list { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.35) transparent; }
        .scores-list::-webkit-scrollbar { width: 6px; }
        .scores-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.35); border-radius: 999px; }
      `}</style>
    </>
  );
}
