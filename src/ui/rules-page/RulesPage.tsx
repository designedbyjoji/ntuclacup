import { ArrowRight } from "lucide-react";
import Header from "../general/Header";
import ScorebugCard from "./ScorebugCard";
import AdvancementCard from "./AdvancementCard";
import { delaFont } from "./shared";
import PageBackground from "../general/PageBackground";
import { useLang, usePageTitle } from "@/i18n";
import { BRAND, pageTitle } from "../general/brand";
import { PresentsLink } from "../general/PresentsLink";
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
const TEXT = {
  zh: {
    title: "賽制規則",
    fullRules: "完整規則",                       // 右下角按鈕文字（PDF 換檔：改上面 import 的檔名）
    fullRulesA11y: "完整規則（PDF，另開新分頁）",
  },
  en: {
    title: "RULES",
    fullRules: "Full Rules (Chinese)",           // 目前 PDF 只有中文版
    fullRulesA11y: "Full rules (PDF in Chinese, opens in a new tab)",
  },
};
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
// ══════════════════════════════════════════════════════════════════

export default function RulesPage() {
  const { lang } = useLang();
  const t = TEXT[lang];
  const brand = BRAND[lang];
  usePageTitle({ zh: pageTitle("zh", TEXT.zh.title), en: pageTitle("en", "Rules") });

  return (
    <>
      <Header />
      {/* 電腦版：整頁剛好一個畫面高，不用捲動；卡片吃掉中間剩下的高度（太矮的螢幕最低 620px，超過才捲） */}
      <main className="relative min-h-[100svh] bg-black lg:flex lg:h-[100svh] lg:min-h-[620px] lg:flex-col">
        <PageBackground darken={BG_DARKEN} />

        <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:pt-[calc(80px+clamp(1rem,4svh,3rem))] lg:pb-[clamp(1rem,3svh,2rem)]">
          <h1 className="text-white" style={{ fontFamily: delaFont, fontSize: "clamp(2rem, min(4.3vw, 7.5svh), 4.4rem)", letterSpacing: "0.04em", lineHeight: 1.2 }}>
            {t.title}
          </h1>

          <div className="mt-8 sm:mt-12 grid gap-6 lg:mt-[clamp(1rem,3.5svh,3rem)] lg:min-h-0 lg:flex-1 lg:gap-9 lg:grid-cols-[1.42fr_1fr]">
            <ScorebugCard />
            <AdvancementCard />
          </div>

          {/* 最下面一列：左 Presented by、右「完整規則」按鈕 */}
          <div className="mt-12 flex items-center justify-between gap-4 lg:mt-[clamp(0.75rem,2.5svh,2rem)]">
            <PresentsLink src={brand.presents} alt={brand.host} style={{ width: "clamp(140px, min(13vw, 22svh), 220px)" }} />
            <a
              href={pdfRules}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.fullRulesA11y}
              className="group inline-flex shrink-0 items-center gap-2 sm:gap-3 rounded-full border-2 border-white bg-white px-4 sm:px-6 py-2 sm:py-2.5 text-black whitespace-nowrap transition-all duration-200 hover:bg-white/90 active:scale-95"
              style={{ fontFamily: "'Noto Sans TC', sans-serif", fontWeight: 700, fontSize: "clamp(0.85rem, 1.05vw, 1.05rem)", letterSpacing: lang === "en" ? "0.06em" : "0.1em" }}
            >
              {t.fullRules}
              <ArrowRight strokeWidth={2.5} className="h-[1.3em] w-[1.3em] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
