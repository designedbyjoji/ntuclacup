import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import Header from "../general/Header";
import ScorebugCard from "./ScorebugCard";
import AdvancementCard from "./AdvancementCard";
import { delaFont } from "./shared";
import imgBuilding from "@/imports/home-page/battleLA2026-building.svg?url";
import imgLetters from "@/imports/home-page/battleLA2026-letters.svg?url";
import imgHoops from "@/imports/home-page/battleLA2026-hoops.svg?url";
import imgPresents from "@/imports/home-page/Presents.svg?url";
import pdfRules from "@/imports/rules/文學院籃球邀請賽章程.pdf?url"; // 完整規則 PDF

/**
 * 「賽制規則」獨立頁面（/rules）
 * ─────────────────────────────────────────────────────────────
 * 背景：首頁那張體育館插畫（外框字＋建築＋籃框）壓暗，固定在畫面後面。
 * 左卡：Scorebug（hover 看規則、Switch 切換小組／次輪）
 * 右卡：晉級規則
 * 右下角：「完整規則」按鈕，另開新分頁打開 PDF
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const PAGE_TITLE = "賽制規則｜Battle LA. 2026 臺大文學院籃球邀請賽";
const TITLE = "賽制規則";
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
const HOST = "Presented by NTU J-LIS Men's Basketball 臺大日文圖資男籃";
const FULL_RULES_LABEL = "完整規則"; // 右下角按鈕文字（PDF 換檔：改上面 import 的檔名）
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

          {/* 最下面一列：左 Presented by、右「完整規則」按鈕 */}
          <div className="mt-12 flex items-center justify-between gap-4">
            <img src={imgPresents} alt={HOST} draggable={false} className="block h-auto select-none" style={{ width: "clamp(150px, 13vw, 220px)" }} />
            <a
              href={pdfRules}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${FULL_RULES_LABEL}（PDF，另開新分頁）`}
              className="group inline-flex shrink-0 items-center gap-2 sm:gap-3 rounded-full border-2 border-white bg-white px-4 sm:px-6 py-2 sm:py-2.5 text-black whitespace-nowrap transition-all duration-200 hover:bg-white/90 active:scale-95"
              style={{ fontFamily: "'Noto Sans TC', sans-serif", fontWeight: 700, fontSize: "clamp(0.85rem, 1.05vw, 1.05rem)", letterSpacing: "0.1em" }}
            >
              {FULL_RULES_LABEL}
              <ArrowRight strokeWidth={2.5} className="h-[1.3em] w-[1.3em] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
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
