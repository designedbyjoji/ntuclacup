/**
 * 完整比分頁的資料：分組名單＋賽程（依章程，12/6 台大醫學體育館）
 * ─────────────────────────────────────────────────────────────
 * 📱 比賽當天（手機用 GitHub 改這個檔，存檔後 Vercel 約 1–2 分鐘更新）：
 *   ● 每一行最後面有兩個地方可以改，其他（尤其 time 時間）不要動：
 *     status: "auto"               ← 比賽狀態（見下面）
 *     score: { away: 0, home: 0 }  ← 比分；away＝卡片左邊（AWAY）、home＝卡片右邊（HOME）
 *     ⚠️ 這行前面是 home 先寫，score 裡是 away 先寫，別填反。
 *   ● status 可以填：
 *     "auto"   照表定時間自動切換（開打前顯示時間 → 開打後「比賽中」→ 時段結束「已結束」）
 *     "live"   強制顯示比賽中（紅框）  ← 比賽延誤、還沒打完時用
 *     "final"  強制顯示已結束          ← 打完就改這個，戰績才會算進去
 *     "upcoming" 強制顯示未開打
 *   ● 戰績表：比賽中、已結束的比分都會算進去（改了比分就跟著變）；晉級／淘汰要等那組全部已結束才標。
 *   ● 四強抽籤後把「抽籤決定」改成隊名（抽籤沒辦法自動）。
 *   ● 冠亞賽、季殿賽的隊名不用改：四強打完（已結束、不是平手）會自動換成勝方／敗方。
 *   ● 每改一次就檢查網站有沒有更新；少一個逗號或括號，Vercel 會部署失敗（網站停在上一版）。
 * 英文版：隊名、場地照下面 TEAM_EN、COURT_EN 對照表翻譯（沒寫在表裡的隊名就直接顯示中文）。
 */

import type { Lang } from "@/i18n";

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════

// ── 分組名單（順序＝還沒打比賽時戰績表的排列順序）──
export const GROUPS = {
  A: ["日文圖資", "蒿吐露死", "得勁"],
  B: ["新北國王張子思", "中文鐵匠鋪", "GTA8"],
  C: ["外文人類", "地理哲學", "那台大機械"],
} as const;

export type GroupKey = keyof typeof GROUPS;

/** stage：group＝小組賽（要填 group），其餘是次輪 */
export type Match = {
  time: string;
  court: "場地甲" | "場地乙";
  stage: "group" | "semi" | "final" | "third";
  group?: GroupKey;
  /** 次輪場次編號，例如 G1、G2 */
  code?: string;
  away: string; // 客隊（卡片左邊）
  home: string; // 主隊（卡片右邊）
  score: { away: number; home: number };
  /** "auto"（或不寫）＝照時間自動判斷；其他＝強制使用（"upcoming" 未開打、"live" 比賽中、"final" 已結束） */
  status?: Status | "auto";
};

export type Status = "upcoming" | "live" | "final";

// ── 比賽日期（臺灣時間）與每場佔用的時段長度（分鐘）：表定時間＋這麼久之後算「已結束」──
export const EVENT_DATE = "2026-12-06";
export const SLOT_MINUTES = { group: 35, knockout: 30 };

// ── 賽程（照時間排；同一時段場地甲在前）──
export const MATCHES: Match[] = [
  { time: "final", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "中文鐵匠鋪", status: "final", score: { away: 13, home: 35 } },
  { time: "final", court: "場地乙", stage: "group", group: "A", home: "日文圖資", away: "蒿吐露死", status: "final", score: { away: 15, home: 32 } },
  { time: "final", court: "場地甲", stage: "group", group: "B", home: "GTA8", away: "中文鐵匠鋪", status: "final", score: { away: 19, home: 25 } },
  { time: "final", court: "場地乙", stage: "group", group: "C", home: "外文人類", away: "地理哲學", status: "final", score: { away: 31, home: 25 } },
  { time: "final", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "GTA8", status: "final", score: { away: 15, home: 39 } },
  { time: "final", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "地理哲學", status: "final", score: { away: 20, home: 21 } },
  { time: "final", court: "場地甲", stage: "group", group: "A", home: "蒿吐露死", away: "得勁", status: "final", score: { away: 19, home: 8 } },
  { time: "final", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "外文人類", status: "final", score: { away: 34, home: 19 } },
  { time: "final", court: "場地甲", stage: "group", group: "A", home: "得勁", away: "日文圖資", status: "final", score: { away: 14, home: 23 } },
  { time: "final", court: "場地甲", stage: "semi", code: "G1", home: "得勁", away: "外文人類", status: "final", score: { away: 11, home: 26 } },
  { time: "live", court: "場地乙", stage: "semi", code: "G2", home: "新北國王張子思", away: "日文圖資", status: "auto", score: { away: 19, home: 37 } },
  { time: "21:25", court: "場地甲", stage: "final", home: "四強賽 G1 勝方", away: "四強賽 G2 勝方", status: "auto", score: { away: 0, home: 0 } },
  { time: "21:25", court: "場地乙", stage: "third", home: "四強賽 G1 敗方", away: "四強賽 G2 敗方", status: "auto", score: { away: 0, home: 0 } },
];

// ── 卡片中間白色標籤的文字 ──
// 中文版：中文＋英文標記（小組賽 Group B、四強賽 G1、冠亞賽 Final）
// 英文版：只顯示英文（Group B、Semifinal G1、Final、3rd Place）
export const STAGE_LABEL = {
  group: { zh: "小組賽", en: "Group" },     // 後面接組別
  semi: { zh: "四強賽", en: "Semifinal" },  // 後面接場次（G1、G2）
  final: { zh: "冠亞賽", en: "Final" },
  third: { zh: "季殿賽", en: "3rd Place" },
} as const;

// ── 英文版的隊名：左邊照抄 GROUPS／MATCHES 裡的中文，右邊填英文 ──
// 還沒有正式英文隊名的先不寫，英文版會直接顯示中文
export const TEAM_EN: Record<string, string> = {
  // 例如："日文圖資": "J-LIS",
  "抽籤決定": "TBD (Draw)",
  "四強賽 G1 勝方": "Winner of G1",
  "四強賽 G2 勝方": "Winner of G2",
  "四強賽 G1 敗方": "Loser of G1",
  "四強賽 G2 敗方": "Loser of G2",
};

// ── 英文版的場地名稱 ──
export const COURT_EN: Record<Match["court"], string> = {
  "場地甲": "Court A",
  "場地乙": "Court B",
};

// ── 頁面標題旁「小組／次輪」Switch 上的字 ──
export const ROUND_LABEL: Record<Lang, Record<Round, string>> = {
  zh: { group: "小組", knockout: "次輪" },
  en: { group: "Group", knockout: "Knockout" },
};

// ── 次輪戰績：名次的稱呼 ──
export const PLACE_LABEL: Record<Lang, string[]> = {
  zh: ["冠軍", "亞軍", "季軍", "殿軍"],
  en: ["Champion", "Runner-up", "3rd Place", "4th Place"],
};
export const NO_RESULT = "－"; // 還沒打完時名次旁顯示的字

/** 依語言顯示隊名 */
export const teamName = (name: string, lang: Lang) => (lang === "en" ? TEAM_EN[name] ?? name : name);
/** 依語言顯示場地 */
export const courtName = (court: Match["court"], lang: Lang) => (lang === "en" ? COURT_EN[court] : court);
// ══════════════════════════════════════════════════════════════════

export type StandingRow = { team: string; w: number; l: number; diff: number };

/**
 * 小組戰績：已開打（比賽中＋已結束）的比賽都算，比分一改就跟著變
 * （比賽中的那場以「目前比分」暫計勝負；平手不算勝負）。
 * 排名：勝場多 → 敗場少 → 淨勝分高 → 分組名單順序。
 * 晉級／淘汰標記仍然要等那一組全部「已結束」才會出現。
 */
export function standings(group: GroupKey, now = Date.now()): StandingRow[] {
  const rows = GROUPS[group].map((team) => ({ team, w: 0, l: 0, diff: 0 }));
  const find = (t: string) => rows.find((r) => r.team === t);
  for (const m of MATCHES) {
    if (m.stage !== "group" || m.group !== group || matchStatus(m, now) === "upcoming") continue;
    const away = find(m.away);
    const home = find(m.home);
    if (!away || !home) continue;
    const d = m.score.home - m.score.away;
    home.diff += d;
    away.diff -= d;
    if (d > 0) { home.w++; away.l++; }
    else if (d < 0) { away.w++; home.l++; }
  }
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.w - a.r.w || a.r.l - b.r.l || b.r.diff - a.r.diff || a.i - b.i)
    .map(({ r }) => r);
}

/** 小組賽＝group；次輪（四強、冠亞、季殿）＝knockout */
export type Round = "group" | "knockout";
export const roundOf = (m: Match): Round => (m.stage === "group" ? "group" : "knockout");
export const matchesOf = (round: Round, now = Date.now()) => resolvedMatches(now).filter((m) => roundOf(m) === round);

// ── 冠亞賽、季殿賽的佔位隊名 → 對應四強賽的勝方／敗方 ──
const PLACEHOLDERS: Record<string, { code: string; win: boolean }> = {
  "四強賽 G1 勝方": { code: "G1", win: true },
  "四強賽 G2 勝方": { code: "G2", win: true },
  "四強賽 G1 敗方": { code: "G1", win: false },
  "四強賽 G2 敗方": { code: "G2", win: false },
};

/** 某場已結束的勝方、敗方（還沒結束或平手＝null） */
function result(m: Match | undefined, now: number): { win: string; lose: string } | null {
  if (!m || matchStatus(m, now) !== "final" || m.score.home === m.score.away) return null;
  return m.score.home > m.score.away ? { win: m.home, lose: m.away } : { win: m.away, lose: m.home };
}

/** 賽程（把「四強賽 G1 勝方」這類佔位字，換成四強賽打完後的實際隊名） */
export function resolvedMatches(now = Date.now()): Match[] {
  const swap = (name: string) => {
    const p = PLACEHOLDERS[name];
    if (!p) return name;
    const r = result(MATCHES.find((m) => m.stage === "semi" && m.code === p.code), now);
    return r ? (p.win ? r.win : r.lose) : name;
  };
  return MATCHES.map((m) => (m.stage === "final" || m.stage === "third" ? { ...m, home: swap(m.home), away: swap(m.away) } : m));
}

/** 小組賽是否已全部結束 */
export const groupDone = (group: GroupKey, now = Date.now()) =>
  MATCHES.every((m) => m.stage !== "group" || m.group !== group || matchStatus(m, now) === "final");

/**
 * 晉級資格（照章程）：各組第一名晉級；各組第二名比淨勝分，最高的晉級；其餘淘汰。
 * ● 第一名、最後一名：那一組比完就確定。
 * ● 第二名：三組都比完才比較（淨勝分相同時比勝場，再相同依 A→B→C 組順序）。
 * 還沒確定的隊伍不會出現在結果裡。
 */
export type Qualify = "advance" | "out";
export function qualification(now = Date.now()): Record<string, Qualify> {
  const out: Record<string, Qualify> = {};
  const seconds: StandingRow[] = [];
  const keys = Object.keys(GROUPS) as GroupKey[];
  for (const g of keys) {
    if (!groupDone(g, now)) continue;
    const rows = standings(g, now);
    out[rows[0].team] = "advance";
    out[rows[rows.length - 1].team] = "out";
    seconds.push(rows[1]);
  }
  if (seconds.length === keys.length) {
    const best = [...seconds].sort((a, b) => b.diff - a.diff || b.w - a.w)[0];
    for (const r of seconds) out[r.team] = r === best ? "advance" : "out";
  }
  return out;
}

/** 表定開打時間（臺灣時間）→ 毫秒 */
export const startOf = (m: Match) => new Date(`${EVENT_DATE}T${m.time}:00+08:00`).getTime();

/** 比賽狀態：status 不是 "auto" 就用它；否則照時間判斷 */
export function matchStatus(m: Match, now = Date.now()): Status {
  if (m.status && m.status !== "auto") return m.status;
  // 保險：time 不小心被改成 "live" 這類字時，當成狀態用，不會整場壞掉
  if (m.time === "upcoming" || m.time === "live" || m.time === "final") return m.time;
  const start = startOf(m);
  if (Number.isNaN(start)) return "upcoming";
  if (now < start) return "upcoming";
  return now < start + SLOT_MINUTES[roundOf(m)] * 60_000 ? "live" : "final";
}

/** 進頁時預設顯示哪一輪：小組賽全部結束後，自動改成次輪 */
export const defaultRound = (now = Date.now()): Round =>
  MATCHES.every((m) => roundOf(m) !== "group" || matchStatus(m, now) === "final") ? "knockout" : "group";

/** 冠亞季殿：從冠亞賽、季殿賽的比分算出（還沒結束或平手的名次是 null） */
export function finalRanking(now = Date.now()): (string | null)[] {
  const matches = resolvedMatches(now);
  const places = (stage: Match["stage"]) => {
    const r = result(matches.find((x) => x.stage === stage), now);
    return r ? [r.win, r.lose] : [null, null];
  };
  return [...places("final"), ...places("third")];
}
