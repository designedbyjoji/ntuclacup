import type { ReactNode } from "react";
import { BLUE, DARK, RED, delaFont, zhFont } from "./shared";
import { useLang, type Lang } from "@/i18n";

/**
 * 右卡：晉級規則
 * ─────────────────────────────────────────────────────────────
 * 1 → 各組第一名晉級
 * 2 → (+/-) 各組第二名淨勝分最高者晉級
 * E → 各組最後一名淘汰
 * 用 em 排版，依卡片寬度等比例縮放（內容寬度 = 38em）。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
// 每個標籤是「一行一個字串」；英文比較長，都拆成兩行
const TEXT = {
  zh: {
    title: "晉級規則",
    first: ["各組第一名晉級"],
    second: ["各組第二名淨勝", "分最高者晉級"], // 兩行（照設計稿斷行）
    plusMinusHint: "淨勝分＝得分－失分",       // 滑到 +/- 時的提示
    last: ["各組最後一名淘汰"],
  },
  en: {
    title: "ADVANCEMENT",
    first: ["Group winners", "advance"],
    second: ["Best runner-up", "by point diff."],
    plusMinusHint: "Point differential = points scored − points allowed",
    last: ["Last place in", "each group eliminated"],
  },
};

// 標籤字級、字距（英文字比較寬，縮小一點、字距收緊）
const LABEL_STYLE: Record<Lang, { fontSize: string; letterSpacing: string }> = {
  zh: { fontSize: "1.9em", letterSpacing: "0.2em" },
  en: { fontSize: "1.7em", letterSpacing: "0.02em" },
};
// ══════════════════════════════════════════════════════════════════

export default function AdvancementCard() {
  const { lang } = useLang();
  const t = TEXT[lang];
  const en = lang === "en";
  const lines = (arr: readonly string[]) => arr.map((line) => <span key={line} className="block">{line}</span>);

  return (
    <section className="flex h-full flex-col items-center rounded-[1.75rem] border-2 border-white/90 px-4 sm:px-8 lg:px-[7%] pt-10 sm:pt-14 pb-10 sm:pb-14 lg:min-h-0 lg:pt-[clamp(1.25rem,5svh,3.5rem)] lg:pb-[clamp(1rem,3.5svh,2.5rem)]">
      <h2 className="text-white" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: "clamp(1.4rem, min(2.5vw, 4.6svh), 2.6rem)", letterSpacing: en ? "0.06em" : "0.2em", paddingLeft: en ? "0.06em" : "0.2em" }}>
        {t.title}
      </h2>

      {/* 手機：依寬度縮放；電腦：依「寬、高」比較緊的那邊縮放（內容高度約 35em；英文三列都是兩行，間距收一點才不會超過） */}
      <div className="flex w-full flex-1 items-center [container-type:inline-size] lg:min-h-0 lg:[container-type:size]">
        <ol
          className="mx-auto flex w-[38em] flex-col [font-size:calc(100cqw/38)] lg:[font-size:min(calc(100cqw/38),calc(100cqh/35))]"
          style={{ fontFamily: delaFont, gap: en ? "5.4em" : "6.4em", padding: "3em 0 1em" }}
        >
          {/* 1：各組第一名晉級 */}
          <li className="flex items-center justify-between">
            <Badge bg={RED}>1</Badge>
            <Label bg={RED} lang={lang}>{lines(t.first)}</Label>
          </li>

          {/* 2：+/- 淨勝分最高者晉級 */}
          <li className="flex items-center">
            <Badge bg={BLUE}>2</Badge>
            <span aria-hidden className="block" style={{ width: "3.4em", margin: "0 0.35em", borderTop: `0.17em dashed ${BLUE}` }} />
            <span
              title={t.plusMinusHint}
              aria-label={t.plusMinusHint}
              className="flex shrink-0 items-center justify-center bg-white"
              style={{ width: "6.6em", height: "3.9em", borderRadius: "0.45em", color: BLUE }}
            >
              <span style={{ fontSize: "2.1em", letterSpacing: "0.05em" }}>+/-</span>
            </span>
            <Label bg={BLUE} lang={lang} className="ml-auto">
              {lines(t.second)}
            </Label>
          </li>

          {/* E：各組最後一名淘汰 */}
          <li className="flex items-center justify-between">
            <Badge bg={DARK}>E</Badge>
            <Label lang={lang}>{lines(t.last)}</Label>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Badge({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full text-white" style={{ width: "5em", height: "5em", background: bg }}>
      <span style={{ fontSize: "2.3em", lineHeight: 1 }}>{children}</span>
    </span>
  );
}

function Label({ bg, lang, className = "", children }: { bg?: string; lang: Lang; className?: string; children: ReactNode }) {
  return (
    <span
      className={`block shrink-0 whitespace-nowrap text-white ${className}`}
      style={{ width: "20em", padding: bg ? "0.75em 1.4em" : "0 0.4em", background: bg, borderRadius: "0.45em", boxShadow: bg ? "0 0.4em 1.2em rgba(0,0,0,0.35)" : undefined }}
    >
      <span className="block" style={{ fontFamily: zhFont, fontWeight: 900, ...LABEL_STYLE[lang], lineHeight: 1.6 }}>{children}</span>
    </span>
  );
}
