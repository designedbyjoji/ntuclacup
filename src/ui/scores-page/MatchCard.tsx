import imgBuilding from "@/imports/rules/Building.svg?url";
import { BLUE, RED, delaFont, zhFont } from "../rules-page/shared";
import { STAGE_LABEL, courtName, teamName, type Match } from "./data";
import { useLang } from "@/i18n";

/**
 * 一張對戰卡：左客隊（AWAY）、中間時間／賽別／場地、右主隊（HOME）
 * ─────────────────────────────────────────────────────────────
 * 填了比分之後，時間換成「客 : 主」比分，輸的一方變淡。
 * 用 em 排版，依卡片寬度等比例縮放（卡片寬 = 44em）。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const BUILDING_OPACITY = 0.22; // 隊名後面小建築的透明度
const LOSER_OPACITY = 0.45;    // 比賽結束後輸球隊伍的亮度
// ══════════════════════════════════════════════════════════════════

/** className：加在外層 <li>（例如電腦版指定放哪一欄） */
export default function MatchCard({ match, className = "" }: { match: Match; className?: string }) {
  const { lang } = useLang();
  const en = lang === "en";
  const { score } = match;
  const awayLost = !!score && score.away < score.home;
  const homeLost = !!score && score.home < score.away;
  const label = STAGE_LABEL[match.stage];
  const away = teamName(match.away, lang);
  const home = teamName(match.home, lang);
  const court = courtName(match.court, lang);
  // 中文版：「小組賽」＋「Group B」；四強賽後面接 G1（沒有英文字）
  // 英文版：沒有中文，只顯示「Group B」「Semifinal G1」「Final」
  const zhLabel = en ? "" : label.zh;
  const tag =
    match.stage === "group" ? `${label.en} ${match.group}`
    : match.stage === "semi" ? [en ? label.en : "", match.code].filter(Boolean).join(" ")
    : match.code ?? label.en;
  const a11y = en
    ? `${match.time} ${court}: ${tag}, ${away} (away) vs ${home} (home)${score ? `, score ${score.away}–${score.home}` : ""}`
    : `${match.time} ${court}：${label.zh}${tag ? ` ${tag}` : ""}，${away}（客）對 ${home}（主）${score ? `，比分 ${score.away} 比 ${score.home}` : ""}`;

  return (
    <li className={`[container-type:inline-size] ${className}`}>
      <article
        className="grid w-[44em] grid-cols-[13em_1fr_13em] items-center rounded-[1.4em] border-2 border-white/90 [font-size:calc(100cqw/44)]"
        style={{ height: "11.2em", padding: "0 0.6em" }}
        aria-label={a11y}
      >
        <Team name={away} side="away" dim={awayLost} />

        <div className="flex flex-col items-center text-white" style={{ gap: "0.9em" }}>
          {score ? (
            <span className="tabular-nums" style={{ fontFamily: delaFont, fontSize: "1.45em", letterSpacing: "0.08em", lineHeight: 1 }}>
              {score.away} : {score.home}
            </span>
          ) : (
            <span className="tabular-nums" style={{ fontFamily: "'Noto Sans TC', sans-serif", fontWeight: 700, fontSize: "1.4em", letterSpacing: "0.1em", lineHeight: 1 }}>
              {match.time}
            </span>
          )}
          <span className="flex items-baseline whitespace-nowrap bg-white text-black" style={{ gap: "0.4em", padding: "0.4em 0.9em", borderRadius: "0.35em", fontSize: "1.3em", lineHeight: 1.15 }}>
            {zhLabel && <span style={{ fontFamily: zhFont, fontWeight: 700 }}>{zhLabel}</span>}
            {tag && <span style={{ fontFamily: delaFont, letterSpacing: "0.02em" }}>{tag}</span>}
          </span>
          <span style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "0.95em", letterSpacing: en ? "0.06em" : "0.12em", lineHeight: 1 }}>
            @{court}
          </span>
        </div>

        <Team name={home} side="home" dim={homeLost} />
      </article>
    </li>
  );
}

function Team({ name, side, dim }: { name: string; side: "away" | "home"; dim: boolean }) {
  const away = side === "away";
  return (
    <div className="relative flex flex-col items-center justify-center transition-opacity" style={{ height: "100%", gap: "0.75em", opacity: dim ? LOSER_OPACITY : 1 }}>
      <img
        src={imgBuilding}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
        style={{ width: "7.6em", opacity: BUILDING_OPACITY }}
      />
      <span className="relative whitespace-nowrap text-white" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "1.4em", letterSpacing: "0.06em", lineHeight: 1.2 }}>
        {name}
      </span>
      <span
        className="relative text-white"
        style={{ fontFamily: delaFont, fontSize: "1.05em", letterSpacing: "0.12em", lineHeight: 1, padding: "0.3em 0.75em 0.3em 0.87em", borderRadius: "0.2em", background: away ? BLUE : RED }}
      >
        {away ? "AWAY" : "HOME"}
      </span>
    </div>
  );
}
