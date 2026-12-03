/**
 * 完整比分頁的資料：分組名單＋賽程（依章程，12/6 台大醫學體育館）
 * ─────────────────────────────────────────────────────────────
 * 比賽打完後，在那場比賽填上 score: { away: 客隊分數, home: 主隊分數 }，
 * 卡片就會從「時間」換成比分，右邊戰績表（W / L / +/-）也會自動算好。
 * 次輪的隊伍抽籤後，直接把 away / home 改成隊名即可。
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
  score?: { away: number; home: number };
};

// ── 賽程（照時間排；同一時段場地甲在前）──
export const MATCHES: Match[] = [
  { time: "18:00", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "中文鐵匠鋪" },
  { time: "18:00", court: "場地乙", stage: "group", group: "A", home: "日文圖資", away: "蒿吐露死" },
  { time: "18:35", court: "場地甲", stage: "group", group: "B", home: "GTA8", away: "中文鐵匠鋪" },
  { time: "18:35", court: "場地乙", stage: "group", group: "C", home: "外文人類", away: "地理哲學" },
  { time: "19:10", court: "場地甲", stage: "group", group: "B", home: "新北國王張子思", away: "GTA8" },
  { time: "19:10", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "地理哲學" },
  { time: "19:45", court: "場地甲", stage: "group", group: "A", home: "蒿吐露死", away: "得勁" },
  { time: "19:45", court: "場地乙", stage: "group", group: "C", home: "那台大機械", away: "外文人類" },
  { time: "20:20", court: "場地甲", stage: "group", group: "A", home: "得勁", away: "日文圖資" },
  { time: "20:55", court: "場地甲", stage: "semi", code: "G1", home: "抽籤決定", away: "抽籤決定" },
  { time: "20:55", court: "場地乙", stage: "semi", code: "G2", home: "抽籤決定", away: "抽籤決定" },
  { time: "21:20", court: "場地甲", stage: "final", home: "四強賽 G1 勝方", away: "四強賽 G2 勝方" },
  { time: "21:20", court: "場地乙", stage: "third", home: "四強賽 G1 敗方", away: "四強賽 G2 敗方" },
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

/** 依語言顯示隊名 */
export const teamName = (name: string, lang: Lang) => (lang === "en" ? TEAM_EN[name] ?? name : name);
/** 依語言顯示場地 */
export const courtName = (court: Match["court"], lang: Lang) => (lang === "en" ? COURT_EN[court] : court);
// ══════════════════════════════════════════════════════════════════

export type StandingRow = { team: string; w: number; l: number; diff: number };

/** 依已填比分的小組賽算戰績：勝場多的在前，同勝場比淨勝分，再相同維持名單順序 */
export function standings(group: GroupKey): StandingRow[] {
  const rows = GROUPS[group].map((team) => ({ team, w: 0, l: 0, diff: 0 }));
  const find = (t: string) => rows.find((r) => r.team === t);
  for (const m of MATCHES) {
    if (m.stage !== "group" || m.group !== group || !m.score) continue;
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
