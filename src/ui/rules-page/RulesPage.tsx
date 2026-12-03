import { useEffect } from "react";
import Header from "../general/Header";
import ScorebugCard from "./ScorebugCard";
import AdvancementCard from "./AdvancementCard";
import { delaFont } from "./shared";
import imgBuilding from "@/imports/home-page/battleLA2026-building.svg?url";
import imgLetters from "@/imports/home-page/battleLA2026-letters.svg?url";
import imgHoops from "@/imports/home-page/battleLA2026-hoops.svg?url";
import imgPresents from "@/imports/home-page/Presents.svg?url";

/**
 * 「賽制規劃」獨立頁面（/rules）
 * ─────────────────────────────────────────────────────────────
 * 背景：首頁那張體育館插畫（外框字＋建築＋籃框）壓暗，固定在畫面後面。
 * 左卡：Scorebug（hover 看規則、Switch 切換小組／次輪）
 * 右卡：晉級規則
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const PAGE_TITLE = "賽制規劃｜Battle LA. 2026 臺大文學院籃球邀請賽";
const TITLE = "賽制規劃";
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
const HOST = "Presented by NTU J-LIS Men's Basketball 臺大日文圖資男籃";
// ══════════════════════════════════════════════════════════════════

export default function RulesPage() {
  useEffect(() => {
    document.title = PAGE_TITLE;
  }, []);

  return (
    <>
      <Header />
      <main className="relative min-h-[100svh] bg-black">
        <Background />

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8">
          <h1 className="text-white" style={{ fontFamily: delaFont, fontSize: "clamp(2.2rem, 4.3vw, 4.4rem)", letterSpacing: "0.04em", lineHeight: 1.2 }}>
            {TITLE}
          </h1>

          <div className="mt-8 sm:mt-12 grid gap-6 lg:gap-9 lg:grid-cols-[1.42fr_1fr]">
            <ScorebugCard />
            <AdvancementCard />
          </div>

          <img src={imgPresents} alt={HOST} draggable={false} className="mt-12 block h-auto select-none" style={{ width: "clamp(150px, 13vw, 220px)" }} />
        </div>
      </main>
    </>
  );
}

/** 背景插畫：比例同原圖 1728×914，蓋滿畫面、對齊底部 */
function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden select-none" style={{ containerType: "size" }}>
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ width: "max(100cqw, 100cqh * 1728 / 914)", aspectRatio: "1728 / 914" }}
      >
        <img src={imgLetters} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
        <img src={imgBuilding} alt="" draggable={false} className="absolute bottom-0 left-0 w-full" style={{ height: `${(819 / 914) * 100}%` }} />
        <img src={imgHoops} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, rgba(0,0,0,0.95) 0, rgba(0,0,0,${BG_DARKEN}) 22%, rgba(0,0,0,${BG_DARKEN}) 100%)` }} />
    </div>
  );
}
