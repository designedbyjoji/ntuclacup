import { useState } from "react";
import { BLUE, DARK, RED, delaFont, zhFont, HT } from "../rules-page/shared";
import PillSwitch from "../general/PillSwitch";
import { GROUPS, NO_RESULT, PLACE_LABEL, finalRanking, qualification, standings, teamName, type GroupKey, type Round } from "./data";
import { useLang } from "@/i18n";

/**
 * 戰績卡（STANDINGS）
 * ─────────────────────────────────────────────────────────────
 * round＝group（小組）：
 *   ● 從 data.ts「已結束」比賽的比分自動算 W / L / +/-，依名次排列（比賽中的不算）。
 *   ● 名次圓章：第 1 名紅「1」、第 2 名藍「2」、最後一名「E」（同晉級規則）。
 *   ● 晉級資格確定後，隊名旁標「晉級」（白底）或「淘汰」（灰字，整列變淡）。
 *   ● 底部 Switch 切換 A／B／C 組。
 * round＝knockout（次輪）：
 *   ● 冠軍／亞軍／季軍／殿軍，由冠亞賽、季殿賽的比分決定；還沒打完顯示「－」。
 * 用 em 排版：電腦版依卡片寬、高比較緊的那邊等比例縮放（內容約 40em × 19em）；
 * 手機版內容寬 32em（欄位較窄），字會比電腦版的比例大一些。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const TITLE = { group: "STANDINGS", knockout: "FINAL STANDINGS" };
const COLS = ["W", "L", "+/-"];
const RANK_BADGES = [
  { text: "1", bg: RED },
  { text: "2", bg: BLUE },
  { text: "E", bg: DARK },
];
const BRONZE = "#9A5B3A"; // 殿軍圓章（呼應背景的紅磚色）
const PLACE_BADGES = [RED, BLUE, HT, BRONZE]; // 冠、亞、季、殿的圓章顏色（季＝中場 HT 紫、殿＝紅磚銅色）
const OUT_OPACITY = 0.45; // 淘汰隊伍整列的亮度
const QUALIFY_TEXT = {
  zh: { advance: "晉級", out: "淘汰" },
  en: { advance: "Q", out: "OUT" },
};

// ── 組別 Switch 上的字與螢幕閱讀器文字（中／英）──
const TEXT = {
  zh: { caption: (g: string) => `${g} 組戰績`, final: "次輪最終名次", team: "隊伍", place: "名次", switch: "切換組別" },
  en: { caption: (g: string) => `Group ${g} standings`, final: "Final standings", team: "Team", place: "Place", switch: "Switch group" },
};
// ══════════════════════════════════════════════════════════════════

const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];
const fmtDiff = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export default function StandingsCard({ round = "group", now = Date.now() }: { round?: Round; now?: number }) {
  const { lang } = useLang();
  const t = TEXT[lang];
  const [group, setGroup] = useState<GroupKey>("A");
  const knockout = round === "knockout";

  return (
    <section className="flex h-full flex-col items-center rounded-[1.75rem] border-2 border-white/90 px-4 sm:px-8 lg:px-[5%] pt-8 sm:pt-10 pb-8 sm:pb-10 lg:min-h-0 lg:pt-[clamp(1rem,4svh,2.5rem)] lg:pb-[clamp(0.9rem,3svh,2rem)]">
      <div className="flex w-full flex-1 items-center [container-type:inline-size] lg:min-h-0 lg:[container-type:size]">
        <div className="mx-auto w-[32em] text-white [font-size:calc(100cqw/32)] lg:w-[40em] lg:[font-size:min(calc(100cqw/40),calc(100cqh/19))]" style={{ fontFamily: delaFont }}>
          <h2 key={round} className="standings-swap text-center" style={{ fontSize: "1.25em", letterSpacing: "0.16em", paddingLeft: "0.16em", lineHeight: 1 }}>
            {TITLE[round]}
          </h2>

          {knockout ? <FinalTable now={now} /> : <GroupTable group={group} now={now} />}
        </div>
      </div>

      {/* ── A／B／C 組 Switch（次輪時隱藏，但保留位置，切換時卡片不會跳動）── */}
      <div aria-hidden={knockout} className={`pt-6 lg:pt-[clamp(0.5rem,2svh,1.5rem)] transition-opacity duration-200 ${knockout ? "invisible opacity-0" : ""}`}>
        <PillSwitch
          ariaLabel={t.switch}
          value={group}
          onChange={setGroup}
          options={GROUP_KEYS.map((k) => ({
            key: k,
            label: lang === "en"
              ? <>Group <span style={{ fontFamily: delaFont, fontWeight: 400 }}>{k}</span></>
              : <><span style={{ fontFamily: delaFont, fontWeight: 400 }}>{k}</span> 組</>,
          }))}
        />
      </div>

      <style>{`
        @keyframes standingsSwap { from { opacity: 0; transform: translateY(0.4em); } to { opacity: 1; transform: none; } }
        .standings-swap { animation: standingsSwap 0.25s ease-out; }
        @media (prefers-reduced-motion: reduce) { .standings-swap { animation: none; } }
      `}</style>
    </section>
  );
}

/** 小組賽：W / L / +/- 表 */
function GroupTable({ group, now }: { group: GroupKey; now: number }) {
  const { lang } = useLang();
  const t = TEXT[lang];
  const rows = standings(group, now);
  const qualify = qualification(now);

  return (
    <table className="w-full border-collapse" style={{ marginTop: "2.2em" }}>
      <caption className="sr-only">{t.caption(group)}</caption>
      <colgroup>
        <col />
        {COLS.map((c) => <col key={c} className="w-[4.6em] lg:w-[6.5em]" />)}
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
          const q = qualify[r.team];
          return (
            <tr key={r.team} className="transition-opacity duration-500" style={{ opacity: q === "out" ? OUT_OPACITY : 1 }}>
              <th scope="row" className="text-left font-normal" style={{ padding: "0.7em 0" }}>
                <span className="flex items-center" style={{ gap: "0.85em" }}>
                  <Badge bg={badge.bg}>{badge.text}</Badge>
                  <span className="whitespace-nowrap" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "1.45em", letterSpacing: "0.06em" }}>{teamName(r.team, lang)}</span>
                  {q && (
                    <span
                      className={`shrink-0 whitespace-nowrap ${q === "advance" ? "bg-white text-black" : "border border-white/60 text-white"}`}
                      style={{ fontFamily: lang === "en" ? delaFont : zhFont, fontWeight: lang === "en" ? 400 : 700, fontSize: "0.8em", letterSpacing: "0.1em", lineHeight: 1, padding: "0.35em 0.55em", borderRadius: "0.3em" }}
                    >
                      {QUALIFY_TEXT[lang][q]}
                    </span>
                  )}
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
  );
}

/** 次輪：冠軍／亞軍／季軍／殿軍 */
function FinalTable({ now }: { now: number }) {
  const { lang } = useLang();
  const t = TEXT[lang];
  const ranking = finalRanking(now);

  // 手機：整張表放大 1.25 倍（欄位少，放得下）
  return (
    <table className="standings-swap w-full border-collapse [font-size:1.25em] lg:[font-size:1em]" style={{ marginTop: "1.6em" }}>
      <caption className="sr-only">{t.final}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">{t.place}</th>
          <th scope="col">{t.team}</th>
        </tr>
      </thead>
      <tbody>
        {PLACE_LABEL[lang].map((place, i) => (
          <tr key={place}>
            <th scope="row" className="text-left font-normal" style={{ padding: "0.5em 0" }}>
              <span className="flex items-center" style={{ gap: "0.85em" }}>
                <Badge bg={PLACE_BADGES[i]}>{i + 1}</Badge>
                <span className="whitespace-nowrap" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "1.45em", letterSpacing: "0.12em" }}>{place}</span>
              </span>
            </th>
            <td className="text-right" style={{ paddingRight: "1.5em" }}>
              <span className={`whitespace-nowrap ${ranking[i] ? "" : "text-white/60"}`} style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "1.45em", letterSpacing: "0.06em" }}>
                {ranking[i] ? teamName(ranking[i]!, lang) : NO_RESULT}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Badge({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: "2.5em", height: "2.5em", background: bg }}>
      <span style={{ fontSize: "1.2em", lineHeight: 1 }}>{children}</span>
    </span>
  );
}
