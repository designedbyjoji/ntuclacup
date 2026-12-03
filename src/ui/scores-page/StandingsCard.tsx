import { useState } from "react";
import { BLUE, DARK, RED, delaFont, zhFont } from "../rules-page/shared";
import { GROUPS, standings, teamName, type GroupKey } from "./data";
import { useLang } from "@/i18n";

/**
 * 右上卡：小組戰績表（STANDINGS）
 * ─────────────────────────────────────────────────────────────
 * ● 從 data.ts 已填的比分自動算 W / L / +/-，依名次排列。
 * ● 名次圓章：第 1 名紅「1」、第 2 名藍「2」、最後一名「E」（同晉級規則）。
 * ● 底部 Switch 切換 A／B／C 組。
 * ● 用 em 排版，依卡片寬、高比較緊的那邊等比例縮放（內容約 40em × 19em）。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const TITLE = "STANDINGS";
const COLS = ["W", "L", "+/-"];
const RANK_BADGES = [
  { text: "1", bg: RED },
  { text: "2", bg: BLUE },
  { text: "E", bg: DARK },
];
const SWITCH_MS = 320; // 組別 Switch 滑塊動畫時間（毫秒）

// ── 組別 Switch 上的字與螢幕閱讀器文字（中／英）──
const TEXT = {
  zh: { caption: (g: string) => `${g} 組戰績`, team: "隊伍", switch: "切換組別" },
  en: { caption: (g: string) => `Group ${g} standings`, team: "Team", switch: "Switch group" },
};
// ══════════════════════════════════════════════════════════════════

const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];
const fmtDiff = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function StandingsCard() {
  const { lang } = useLang();
  const t = TEXT[lang];
  const [group, setGroup] = useState<GroupKey>("A");
  const rows = standings(group);
  const gi = GROUP_KEYS.indexOf(group);

  return (
    <section className="flex h-full flex-col items-center rounded-[1.75rem] border-2 border-white/90 px-4 sm:px-8 lg:px-[5%] pt-8 sm:pt-10 pb-8 sm:pb-10 lg:min-h-0 lg:pt-[clamp(1rem,4svh,2.5rem)] lg:pb-[clamp(0.9rem,3svh,2rem)]">
      <div className="flex w-full flex-1 items-center [container-type:inline-size] lg:min-h-0 lg:[container-type:size]">
        <div className="mx-auto w-[40em] text-white [font-size:calc(100cqw/40)] lg:[font-size:min(calc(100cqw/40),calc(100cqh/19))]" style={{ fontFamily: delaFont }}>
          <h2 className="text-center" style={{ fontSize: "1.25em", letterSpacing: "0.16em", paddingLeft: "0.16em", lineHeight: 1 }}>
            {TITLE}
          </h2>

          <table className="w-full border-collapse" style={{ marginTop: "2.2em" }}>
            <caption className="sr-only">{t.caption(group)}</caption>
            <colgroup>
              <col />
              {COLS.map((c) => <col key={c} style={{ width: "8em" }} />)}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="sr-only">{t.team}</th>
                {COLS.map((c) => (
                  <th key={c} scope="col" className="text-center font-normal text-white/60" style={{ fontSize: "0.85em", paddingBottom: "1em" }}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody key={group} className="standings-swap">
              {rows.map((r, i) => {
                const badge = i === rows.length - 1 ? RANK_BADGES[2] : RANK_BADGES[Math.min(i, 1)];
                return (
                  <tr key={r.team}>
                    <th scope="row" className="text-left font-normal" style={{ padding: "0.7em 0" }}>
                      <span className="flex items-center" style={{ gap: "0.85em" }}>
                        <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: "2.5em", height: "2.5em", background: badge.bg }}>
                          <span style={{ fontSize: "1.2em", lineHeight: 1 }}>{badge.text}</span>
                        </span>
                        <span className="whitespace-nowrap" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "1.45em", letterSpacing: "0.06em" }}>{teamName(r.team, lang)}</span>
                      </span>
                    </th>
                    {[r.w, r.l, fmtDiff(r.diff)].map((v, j) => (
                      <td key={j} className="text-center tabular-nums" style={{ fontSize: "1.2em" }}>{v}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── A／B／C 組 Switch ── */}
      <div role="group" aria-label={t.switch} className="pt-6 lg:pt-[clamp(0.5rem,2svh,1.5rem)]">
        <div className="relative grid grid-cols-3 rounded-full border-2 border-white p-[3px]">
          <span
            aria-hidden
            className="standings-thumb absolute rounded-full bg-white"
            style={{
              top: 3,
              bottom: 3,
              left: 3,
              width: `calc((100% - 6px) / ${GROUP_KEYS.length})`,
              transform: `translateX(${gi * 100}%)`,
              transition: `transform ${SWITCH_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            }}
          />
          {GROUP_KEYS.map((k) => {
            const on = k === group;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setGroup(k)}
                className={`relative whitespace-nowrap rounded-full px-[1em] py-[0.35em] ${on ? "text-black" : "text-white hover:text-white/70"}`}
                style={{ transition: `color ${SWITCH_MS}ms ease`, fontFamily: zhFont, fontWeight: 700, fontSize: "0.95rem", letterSpacing: "0.1em" }}
              >
                {lang === "en" ? (
                  <>Group <span style={{ fontFamily: delaFont, fontWeight: 400 }}>{k}</span></>
                ) : (
                  <><span style={{ fontFamily: delaFont, fontWeight: 400 }}>{k}</span> 組</>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes standingsSwap { from { opacity: 0; transform: translateY(0.4em); } to { opacity: 1; transform: none; } }
        .standings-swap { animation: standingsSwap 0.25s ease-out; }
        @media (prefers-reduced-motion: reduce) { .standings-swap { animation: none; } .standings-thumb { transition: none !important; } }
      `}</style>
    </section>
  );
}
