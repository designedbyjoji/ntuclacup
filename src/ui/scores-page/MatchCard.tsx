import imgBuilding from "@/imports/rules/Building.svg?url";
import { BLUE, RED, delaFont, zhFont } from "../rules-page/shared";
import { STAGE_LABEL, courtName, matchStatus, teamName, type Match } from "./data";
import { useLang } from "@/i18n";

/**
 * 一張對戰卡：左客隊（AWAY）、中間 時間／賽別／場地、右主隊（HOME）；比分在各隊 AWAY／HOME 標籤下方
 * ─────────────────────────────────────────────────────────────
 * 狀態（照時間自動切換，見 data.ts），顯示在時間右邊：
 *   未開打＝只有時間（比分變淡）→ 比賽中＝紅色「比賽中」標籤＋紅框 → 已結束＝灰色「已結束」，輸的一方變淡。
 * 用 em 排版，依卡片寬度等比例縮放（卡片寬 = 44em）。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const BUILDING_OPACITY = 0.22; // 隊名後面小建築的透明度
const LOSER_OPACITY = 0.45;    // 比賽結束後輸球隊伍的亮度
const STATUS_TEXT = {
  zh: { live: "比賽中", final: "已結束" },
  en: { live: "LIVE", final: "FINAL" },
};
// ══════════════════════════════════════════════════════════════════

/** className：加在外層 <li>（例如電腦版指定放哪一欄） */
export default function MatchCard({ match, now, className = "" }: { match: Match; now: number; className?: string }) {
  const { lang } = useLang();
  const en = lang === "en";
  const { score } = match;
  const status = matchStatus(match, now);
  const live = status === "live";
  const final = status === "final";
  const awayLost = final && score.away < score.home;
  const homeLost = final && score.home < score.away;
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
    ? `${match.time} ${court}: ${tag}, ${away} (away) vs ${home} (home)${status === "upcoming" ? "" : `, ${STATUS_TEXT.en[status]} ${score.away}–${score.home}`}`
    : `${match.time} ${court}：${label.zh}${tag ? ` ${tag}` : ""}，${away}（客）對 ${home}（主）${status === "upcoming" ? "" : `，${STATUS_TEXT.zh[status]} ${score.away} 比 ${score.home}`}`;

  return (
    <li className={`[container-type:inline-size] ${className}`}>
      <article
        className="grid w-[44em] grid-cols-[13em_1fr_13em] items-center rounded-[1.4em] border-2 transition-colors duration-500 [font-size:calc(100cqw/44)]"
        style={{ height: "11.2em", padding: "0 0.6em", borderColor: live ? RED : "rgba(255,255,255,0.9)", boxShadow: live ? `0 0 1.6em ${RED}66` : undefined }}
        aria-label={a11y}
      >
        <Team name={away} side="away" dim={awayLost} score={score.away} pending={status === "upcoming"} />

        <div className="flex flex-col items-center text-white" style={{ gap: "0.9em" }}>
          {/* 時間（位置不變）＋右邊的狀態標籤：比賽中＝紅色、已結束＝灰色 */}
          <span className="relative flex items-center justify-center">
            <span className="tabular-nums" style={{ fontFamily: "'Noto Sans TC', sans-serif", fontWeight: 700, fontSize: "1.4em", letterSpacing: "0.1em", lineHeight: 1 }}>
              {match.time}
            </span>
            {/* time 欄位直接寫了 live／final 這類字時，時間位置已經顯示狀態，就不再重複加標籤 */}
            {status !== "upcoming" && /^\d{1,2}:\d{2}$/.test(match.time) && (
              <span
                className={`absolute left-full ml-[0.6em] flex items-center whitespace-nowrap ${live ? "text-white" : "text-white/60"}`}
                style={{ gap: "0.4em", padding: live ? "0.25em 0.6em" : "0.25em 0", borderRadius: "0.3em", background: live ? RED : undefined, fontFamily: en ? delaFont : zhFont, fontWeight: en ? 400 : 700, fontSize: "0.8em", letterSpacing: "0.1em", lineHeight: 1.1 }}
              >
                {live && <span aria-hidden className="match-live-dot block rounded-full bg-white" style={{ width: "0.5em", height: "0.5em" }} />}
                {STATUS_TEXT[lang][live ? "live" : "final"]}
              </span>
            )}
          </span>
          <span className="flex items-baseline whitespace-nowrap bg-white text-black" style={{ gap: "0.4em", padding: "0.4em 0.9em", borderRadius: "0.35em", fontSize: "1.3em", lineHeight: 1.15 }}>
            {zhLabel && <span style={{ fontFamily: zhFont, fontWeight: 700 }}>{zhLabel}</span>}
            {tag && <span style={{ fontFamily: delaFont, letterSpacing: "0.02em" }}>{tag}</span>}
          </span>
          <span style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "0.95em", letterSpacing: en ? "0.06em" : "0.12em", lineHeight: 1 }}>
            @{court}
          </span>
        </div>

        <Team name={home} side="home" dim={homeLost} score={score.home} pending={status === "upcoming"} />
      </article>
      <style>{`
        @keyframes matchLiveDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
        .match-live-dot { animation: matchLiveDot 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .match-live-dot { animation: none; } }
      `}</style>
    </li>
  );
}

/** 隊伍：隊名 → AWAY／HOME 標籤 → 比分（未開打時變淡） */
function Team({ name, side, dim, score, pending }: { name: string; side: "away" | "home"; dim: boolean; score: number; pending: boolean }) {
  const away = side === "away";
  return (
    <div className="relative flex flex-col items-center justify-center transition-opacity" style={{ height: "100%", gap: "0.45em", opacity: dim ? LOSER_OPACITY : 1 }}>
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
      <span className={`relative tabular-nums ${pending ? "text-white/35" : "text-white"}`} style={{ fontFamily: delaFont, fontSize: "2em", letterSpacing: "0.04em", lineHeight: 1 }}>
        {score}
      </span>
    </div>
  );
}
