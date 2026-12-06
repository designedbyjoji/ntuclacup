/**
 * 完整比分頁的資料：分組名單＋賽程（依章程，12/6 台大醫學體育館）
 * ─────────────────────────────────────────────────────────────
 * 📱 比賽當天（手機用 GitHub 改這個檔，存檔後 Vercel 約 1–2 分鐘更新）：
 *   ● 改比分：只改那一行最後的 score: { away: 客隊, home: 主隊 } 兩個數字。
 *     ⚠️ away＝卡片左邊（AWAY）、home＝卡片右邊（HOME）；這行前面是 home 先寫，別填反。
 *   ● 比賽狀態照表定時間自動切換：開打前顯示時間 → 開打後「比賽中 LIVE」→ 時段結束「已結束 FINAL」。
 *     比賽延誤或提早結束：在那一行加 status: "live" 或 status: "final" 強制指定（不需要時刪掉）。
 *   ● 戰績表只算「已結束」的比賽。
 *   ● 四強抽籤後把「抽籤決定」改成隊名；四強打完把「四強賽 G1 勝方」等改成隊名。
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
  /** 不寫＝照時間自動判斷；寫了就強制使用（"upcoming" 未開打、"live" 比賽中、"final" 已結束） */
  status?: Status;
};

export type Status = "upcoming" | "live" | "final";

// ── 比賽日期（臺灣時間）與每場佔用的時段長度（分鐘）：表定時間＋這麼久之後算「已結束」──
export const EVENT_DATE = "2026-12-06";
export const SLOT_MINUTES = { group: 35, knockout: 30 };

// ── 賽程（照時間排；同一時段場地甲在前）──
export const MATCHES: Match[] = [
  { time: "18:00", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "中文鐵匠鋪", score: { away: 0, home: 0 } },
  { time: "18:00", court: "場地乙", stage: "group", group: "A", home: "日文圖資", away: "蒿吐露死", score: { away: 0, home: 0 } },
  { time: "18:35", court: "場地甲", stage: "group", group: "B", home: "GTA8", away: "中文鐵匠鋪", score: { away: 0, home: 0 } },
  { time: "18:35", court: "場地乙", stage: "group", group: "C", home: "外文人類", away: "地理哲學", score: { away: 0, home: 0 } },
  { time: "19:10", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "GTA8", score: { away: 0, home: 0 } },
  { time: "19:10", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "地理哲學", score: { away: 0, home: 0 } },
  { time: "19:45", court: "場地甲", stage: "group", group: "A", home: "蒿吐露死", away: "得勁", score: { away: 0, home: 0 } },
  { time: "19:45", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "外文人類", score: { away: 0, home: 0 } },
  { time: "20:20", court: "場地甲", stage: "group", group: "A", home: "得勁", away: "日文圖資", score: { away: 0, home: 0 } },
  { time: "20:55", court: "場地甲", stage: "semi", code: "G1", home: "抽籤決定", away: "抽籤決定", score: { away: 0, home: 0 } },
  { time: "20:55", court: "場地乙", stage: "semi", code: "G2", home: "抽籤決定", away: "抽籤決定", score: { away: 0, home: 0 } },
  { time: "21:25", court: "場地甲", stage: "final", home: "四強賽 G1 勝方", away: "四強賽 G2 勝方", score: { away: 0, home: 0 } },
  { time: "21:25", court: "場地乙", stage: "third", home: "四強賽 G1 敗方", away: "四強賽 G2 敗方", score: { away: 0, home: 0 } },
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

/** 依「已結束」小組賽的比分算戰績：勝場多的在前，同勝場比淨勝分，再相同維持名單順序 */
export function standings(group: GroupKey, now = Date.now()): StandingRow[] {
  const rows = GROUPS[group].map((team) => ({ team, w: 0, l: 0, diff: 0 }));
  const find = (t: string) => rows.find((r) => r.team === t);
  for (const m of MATCHES) {
    if (m.stage !== "group" || m.group !== group || matchStatus(m, now) !== "final") continue;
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
    .sort((a, b) => b.r.w - a.r.w || b.r.diff - a.r.diff || a.i - b.i)
    .map(({ r }) => r);
}

/** 小組賽＝group；次輪（四強、冠亞、季殿）＝knockout */
export type Round = "group" | "knockout";
export const roundOf = (m: Match): Round => (m.stage === "group" ? "group" : "knockout");
export const matchesOf = (round: Round) => MATCHES.filter((m) => roundOf(m) === round);

/** 表定開打時間（臺灣時間）→ 毫秒 */
export const startOf = (m: Match) => new Date(`${EVENT_DATE}T${m.time}:00+08:00`).getTime();

/** 比賽狀態：有寫 status 就用它；否則照時間判斷 */
export function matchStatus(m: Match, now = Date.now()): Status {
  if (m.status) return m.status;
  const start = startOf(m);
  if (now < start) return "upcoming";
  return now < start + SLOT_MINUTES[roundOf(m)] * 60_000 ? "live" : "final";
}

/** 進頁時預設顯示哪一輪：小組賽全部結束後，自動改成次輪 */
export const defaultRound = (now = Date.now()): Round =>
  MATCHES.every((m) => roundOf(m) !== "group" || matchStatus(m, now) === "final") ? "knockout" : "group";

/** 冠亞季殿：從冠亞賽、季殿賽的比分算出（還沒結束或平手的名次是 null） */
export function finalRanking(now = Date.now()): (string | null)[] {
  const result = (stage: Match["stage"]) => {
    const m = MATCHES.find((x) => x.stage === stage);
    if (!m || matchStatus(m, now) !== "final" || m.score.home === m.score.away) return [null, null];
    return m.score.home > m.score.away ? [m.home, m.away] : [m.away, m.home];
  };
  return [...result("final"), ...result("third")];
}
