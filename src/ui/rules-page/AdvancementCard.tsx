import type { ReactNode } from "react";
import { BLUE, DARK, RED, delaFont, zhFont } from "./shared";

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
const TEXT = {
  title: "晉級規則",
  first: "各組第一名晉級",
  second: ["各組第二名淨勝", "分最高者晉級"], // 兩行（照設計稿斷行）
  plusMinusHint: "淨勝分＝得分－失分",       // 滑到 +/- 時的提示
  last: "各組最後一名淘汰",
};
// ══════════════════════════════════════════════════════════════════

export default function AdvancementCard() {
  return (
    <section className="flex h-full flex-col items-center rounded-[1.75rem] border-2 border-white/90 px-4 sm:px-8 lg:px-[7%] pt-10 sm:pt-14 pb-10 sm:pb-14 lg:min-h-0 lg:pt-[clamp(1.25rem,5svh,3.5rem)] lg:pb-[clamp(1rem,3.5svh,2.5rem)]">
      <h2 className="text-white" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: "clamp(1.4rem, min(2.5vw, 4.6svh), 2.6rem)", letterSpacing: "0.2em", paddingLeft: "0.2em" }}>
        {TEXT.title}
      </h2>

      {/* 手機：依寬度縮放；電腦：依「寬、高」比較緊的那邊縮放（內容高度約 35em） */}
      <div className="flex w-full flex-1 items-center [container-type:inline-size] lg:min-h-0 lg:[container-type:size]">
        <ol
          className="mx-auto flex w-[38em] flex-col [font-size:calc(100cqw/38)] lg:[font-size:min(calc(100cqw/38),calc(100cqh/35))]"
          style={{ fontFamily: delaFont, gap: "6.4em", padding: "3em 0 1em" }}
        >
          {/* 1：各組第一名晉級 */}
          <li className="flex items-center justify-between">
            <Badge bg={RED}>1</Badge>
            <Label bg={RED}>{TEXT.first}</Label>
          </li>

          {/* 2：+/- 淨勝分最高者晉級 */}
          <li className="flex items-center">
            <Badge bg={BLUE}>2</Badge>
            <span aria-hidden className="block" style={{ width: "3.4em", margin: "0 0.35em", borderTop: `0.17em dashed ${BLUE}` }} />
            <span
              title={TEXT.plusMinusHint}
              aria-label={TEXT.plusMinusHint}
              className="flex shrink-0 items-center justify-center bg-white"
              style={{ width: "6.6em", height: "3.9em", borderRadius: "0.45em", color: BLUE }}
            >
              <span style={{ fontSize: "2.1em", letterSpacing: "0.05em" }}>+/-</span>
            </span>
            <Label bg={BLUE} className="ml-auto">
              {TEXT.second.map((line) => <span key={line} className="block">{line}</span>)}
            </Label>
          </li>

          {/* E：各組最後一名淘汰 */}
          <li className="flex items-center justify-between">
            <Badge bg={DARK}>E</Badge>
            <Label>{TEXT.last}</Label>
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

function Label({ bg, className = "", children }: { bg?: string; className?: string; children: ReactNode }) {
  return (
    <span
      className={`block shrink-0 whitespace-nowrap text-white ${className}`}
      style={{ width: "20em", padding: bg ? "0.75em 1.4em" : "0 0.4em", background: bg, borderRadius: "0.45em", boxShadow: bg ? "0 0.4em 1.2em rgba(0,0,0,0.35)" : undefined }}
    >
      <span className="block" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: "1.9em", letterSpacing: "0.2em", lineHeight: 1.6 }}>{children}</span>
    </span>
  );
}
