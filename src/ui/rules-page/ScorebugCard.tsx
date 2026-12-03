import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import imgBuilding from "@/imports/rules/Building.svg?url";
import { BLUE, DARK, HT, RED, delaFont, zhFont } from "./shared";
import { useLang } from "@/i18n";

/**
 * 左卡：比賽規則 Scorebug
 * ─────────────────────────────────────────────────────────────
 * ● 一個轉播計分板（Scorebug），上面每個元素都代表一條規則。
 * ● 電腦：滑鼠移到元素上（鍵盤：Tab）→ 下方紅色說明列換成那條規則，其他元素變暗。
 * ● 手機／平板（螢幕 < 1024px 或觸控裝置）：自動輪播每一條規則，說明列下方有進度點；
 *   點計分板上的元素可直接跳到那條。卡片捲出畫面時暫停。
 * ● 底部 Switch 切換「小組／次輪」，標題、計時器與說明跟著換。
 * ● 計分板用 em 排版，整塊依卡片寬度等比例縮放（寬度 = 50em）。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════

// ── 兩種賽制：Switch 上的字、卡片標題、計時器顯示、會變的說明（中／英）──
const STAGES = {
  group: {
    clock: "15:00",
    zh: { switchLabel: "小組", title: "小組賽", clockRule: "每節 15 分鐘，全場共 30 分鐘", scoreRule: "小組賽共 9 場" },
    en: { switchLabel: "Group", title: "GROUP STAGE", clockRule: "Two 15-minute halves, 30 minutes in total", scoreRule: "9 games in the group stage" },
  },
  next: {
    clock: "12:30",
    zh: { switchLabel: "次輪", title: "次輪賽", clockRule: "每節 12 分 30 秒，全場共 25 分鐘", scoreRule: "次輪賽共 4 場" },
    en: { switchLabel: "Knockout", title: "KNOCKOUT STAGE", clockRule: "Two 12:30 halves, 25 minutes in total", scoreRule: "4 games in the knockout stage" },
  },
} as const;

// ── 兩種賽制都一樣的說明（key 對應計分板上的元素）──
const RULES = {
  zh: {
    periods: "每場比賽兩節",                         // 1ST（沒有 hover 時也顯示這句）
    halftime: "中場休息 1 分鐘",                      // HT 小圓點
    second: "下半場最後兩分鐘停錶",                   // 2ND
    timeouts: "上下半場每隊各 2 次暫停，每次 1 分鐘", // 下方左右的暫停燈號
    brand: "賽後裁判休息 2 分鐘，下組對決隊伍熱身",  // BATTLE LA.
  },
  en: { // 英文盡量一行放得下（約 40 字元內）
    periods: "Each game has two halves",
    halftime: "1-minute halftime break",
    second: "Clock stops in the final 2 minutes",
    timeouts: "2 timeouts per team per half, 1 min each",
    brand: "2-min referee break; next teams warm up",
  },
};

// ── 其他文字（螢幕閱讀器用）──
const A11Y = {
  zh: { away: "客隊比分：", home: "主隊比分：", clock: "比賽時間：", switch: "切換賽制" },
  en: { away: "Away score: ", home: "Home score: ", clock: "Game clock: ", switch: "Switch stage" },
};

const SCORE = { away: "50", home: "50" }; // 計分板上的比數（裝飾用）
const TIMEOUT_LIGHTS = [true, false];     // 暫停燈號：true＝實心，false＝空心（由外往內）
const DIM = 0.35;                         // hover 時其他元素剩多少亮度（0＝全黑，1＝不變暗）
const LEAVE_DELAY = 120;                  // 滑鼠離開後幾毫秒才換回預設文字（在元素間移動時不會閃）
const SWITCH_MS = 320;                    // 小組／次輪 Switch 滑塊動畫時間（毫秒）

// ── 手機自動輪播 ──
const AUTO_QUERY = "(max-width: 1023px), (hover: none)"; // 符合這個條件就輪播（手機、平板、觸控螢幕）
const AUTO_MS = 3200;                                       // 每條規則停留幾毫秒
const AUTO_ORDER: Spot[] = ["periods", "clock", "halftime", "second", "timeouts", "brand", "score"]; // 輪播順序
// ══════════════════════════════════════════════════════════════════

type StageKey = keyof typeof STAGES;
type Spot = "clock" | "score" | "periods" | "halftime" | "second" | "timeouts" | "brand";

export default function ScorebugCard() {
  const [stageKey, setStageKey] = useState<StageKey>("group");
  const [active, setActive] = useState<Spot | null>(null);
  const leaveTimer = useRef<number>();
  const cardRef = useRef<HTMLElement>(null);
  const auto = useMediaQuery(AUTO_QUERY);
  const [cycle, setCycle] = useState({ i: 0, n: 0 }); // i＝目前第幾條；n 每次跳轉都 +1，用來重新計時
  const [visible, setVisible] = useState(false);
  const { lang } = useLang();
  const en = lang === "en";
  const clock = STAGES[stageKey].clock;
  const stage = STAGES[stageKey][lang];
  const rules = RULES[lang];
  const a11y = A11Y[lang];

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // 輪播：卡片在畫面上才跑
  useEffect(() => {
    if (!auto) return;
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [auto]);

  useEffect(() => {
    if (!auto || !visible) return;
    const t = window.setTimeout(() => setCycle((c) => ({ i: (c.i + 1) % AUTO_ORDER.length, n: c.n + 1 })), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [auto, visible, cycle]);

  const enter = (s: Spot) => {
    window.clearTimeout(leaveTimer.current);
    if (auto) {
      // 輪播中點了某個元素：直接跳到那條，並重新計時
      setCycle((c) => ({ i: AUTO_ORDER.indexOf(s), n: c.n + 1 }));
      return;
    }
    setActive(s);
  };
  const leave = () => {
    if (auto) return;
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive(null), LEAVE_DELAY);
  };

  const shown: Spot | null = auto ? AUTO_ORDER[cycle.i] : active; // 目前亮起的元素

  const ruleText =
    shown === "clock" ? stage.clockRule
    : shown === "score" ? stage.scoreRule
    : shown ? rules[shown]
    : rules.periods;

  const hot = { active: shown, enter, leave };

  return (
    <section ref={cardRef} className="flex h-full flex-col items-center rounded-[1.75rem] border-2 border-white/90 px-4 sm:px-8 lg:px-[6.5%] pt-10 sm:pt-14 pb-8 sm:pb-10 lg:min-h-0 lg:pt-[clamp(1.25rem,5svh,3.5rem)] lg:pb-[clamp(1rem,3.5svh,2.5rem)]">
      <h2 className="text-white" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: "clamp(1.4rem, min(2.5vw, 4.6svh), 2.6rem)", letterSpacing: en ? "0.06em" : "0.2em", paddingLeft: en ? "0.06em" : "0.2em" }}>
        {stage.title}
      </h2>

      {/* ── Scorebug ＋ 說明列（em 等比例縮放）── */}
      {/* 手機：依寬度縮放；電腦：依「寬、高」比較緊的那邊縮放，確保整塊放得進卡片（內容高度約 27em） */}
      <div className="w-full [container-type:inline-size] lg:flex lg:min-h-0 lg:flex-1 lg:items-center lg:[container-type:size]">
        <div
          className="mx-auto w-[50em] select-none [font-size:calc(100cqw/50)] lg:[font-size:min(calc(100cqw/50),calc(100cqh/27.5))]"
          style={{ fontFamily: delaFont, paddingTop: "4em" }}
        >
          <div className="relative w-[50em] bg-white" style={{ height: "13.6em", borderRadius: "0.8em", boxShadow: "0 0.8em 2.4em rgba(0,0,0,0.5)" }}>
            {/* 上層白條（陰影落在下層） */}
            <div className="absolute inset-x-0 top-0 bg-white" style={{ height: "10.4em", borderRadius: "0.8em", boxShadow: "0 0.25em 0.5em rgba(0,0,0,0.3)" }} />
            {/* 黑色遮罩：hover 任一元素時，白色底板變暗（被 hover 的元素在遮罩上面，維持原本亮度） */}
            <BlackOverlay on={!!shown} />

            {/* AWAY：直排字＋藍色比分 */}
            <Hot {...hot} spot="score" spotRadius="0.8em 0 0 0.8em" label={`${a11y.away}${stage.scoreRule}`} className="left-0 top-0" style={{ width: "19.5em", height: "10.4em" }}>
              <span className="absolute left-0 top-0 flex h-full items-center justify-center" style={{ width: "4.1em" }}>
                <span className="block -rotate-90 whitespace-nowrap" style={{ color: BLUE, fontSize: "2.3em", letterSpacing: "0.02em" }}>AWAY</span>
              </span>
              <TeamPill side="away" score={SCORE.away} />
            </Hot>

            {/* HOME：紅色比分＋直排字 */}
            <Hot {...hot} spot="score" spotRadius="0 0.8em 0.8em 0" label={`${a11y.home}${stage.scoreRule}`} className="right-0 top-0" style={{ width: "19.5em", height: "10.4em" }}>
              <TeamPill side="home" score={SCORE.home} />
              <span className="absolute right-0 top-0 flex h-full items-center justify-center" style={{ width: "4.1em" }}>
                <span className="block rotate-90 whitespace-nowrap" style={{ color: RED, fontSize: "2.3em", letterSpacing: "0.02em" }}>HOME</span>
              </span>
            </Hot>

            {/* 中央：計時器＋節次 */}
            <div
              className="absolute left-1/2 -translate-x-1/2 bg-white"
              style={{ top: "0.45em", width: "13.4em", height: "10.3em", borderRadius: "0.7em", boxShadow: "0 0.3em 0.9em rgba(0,0,0,0.38)" }}
            >
              <BlackOverlay on={!!shown} />
              <Hot {...hot} spot="clock" spotRadius="0.7em 0.7em 0 0" label={`${a11y.clock}${stage.clockRule}`} className="inset-x-0 top-0 flex items-center justify-center" style={{ height: "6.6em" }}>
                <span key={clock} className="rules-swap tabular-nums text-black" style={{ fontSize: "2.5em", letterSpacing: "0.04em", lineHeight: 1 }}>
                  {clock}
                </span>
              </Hot>
              <Hot {...hot} spot="periods" label={rules.periods} className="flex items-center justify-center text-white" style={{ left: "0.75em", top: "6.95em", width: "4.2em", height: "1.75em", background: RED, borderRadius: "0.3em" }}>
                <span style={{ fontSize: "0.95em" }}>1ST</span>
              </Hot>
              {/* HT：虛線＋小圓點 */}
              <span className="pointer-events-none absolute border-t-[0.1em] border-dashed border-black/70" style={{ left: "5.05em", right: "5.05em", top: "7.82em" }} />
              <Hot {...hot} spot="halftime" label={rules.halftime} className="flex items-center justify-center rounded-full text-white" style={{ left: "50%", top: "7.82em", width: "1.6em", height: "1.6em", marginLeft: "-0.8em", marginTop: "-0.8em", background: HT }}>
                <span style={{ fontSize: "0.55em" }}>HT</span>
              </Hot>
              <Hot {...hot} spot="second" label={rules.second} className="flex items-center justify-center text-white" style={{ right: "0.75em", top: "6.95em", width: "4.2em", height: "1.75em", background: BLUE, borderRadius: "0.3em" }}>
                <span style={{ fontSize: "0.95em" }}>2ND</span>
              </Hot>
            </div>

            {/* 下層：暫停燈號（左右）＋ BATTLE LA. */}
            <Hot {...hot} spot="timeouts" label={rules.timeouts} className="flex items-center" style={{ left: "0.4em", top: "10.75em", height: "1.4em", gap: "0.45em", padding: "0 0.4em" }}>
              {TIMEOUT_LIGHTS.map((on, i) => <TimeoutLight key={i} on={on} />)}
            </Hot>
            <Hot {...hot} spot="timeouts" label={rules.timeouts} className="flex flex-row-reverse items-center" style={{ right: "0.4em", top: "10.75em", height: "1.4em", gap: "0.45em", padding: "0 0.4em" }}>
              {TIMEOUT_LIGHTS.map((on, i) => <TimeoutLight key={i} on={on} />)}
            </Hot>
            <Hot {...hot} spot="brand" label={rules.brand} className="left-1/2 -translate-x-1/2 flex items-center justify-center text-black" style={{ top: "11.6em", height: "1.8em", padding: "0 0.6em" }}>
              <span className="whitespace-nowrap" style={{ fontSize: "1.2em", letterSpacing: "0.14em" }}>BATTLE LA.</span>
            </Hot>
          </div>

          {/* ── 說明列（紅框）＋ 輪播進度點 ── */}
          <div className="relative">
          <div
            id="scorebug-rule"
            aria-live={auto ? "off" : "polite"}
            className="flex items-center justify-center overflow-hidden text-center text-white"
            style={{ marginTop: "5.4em", minHeight: "3.8em", padding: "0.4em 1em", background: RED, borderRadius: "0.5em" }}
          >
            <span key={ruleText} className="rules-swap" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: en ? "1.6em" : "1.85em", letterSpacing: en ? "0.03em" : "0.16em", lineHeight: 1.35 }}>
              {ruleText}
            </span>
          </div>
          {auto && (
            <div aria-hidden className="absolute left-0 right-0 flex justify-center" style={{ top: "100%", marginTop: "1.6em", gap: "0.8em" }}>
              {AUTO_ORDER.map((s, i) => {
                const on = i === cycle.i;
                return (
                  <span
                    key={s}
                    className="relative block overflow-hidden rounded-full bg-white/30 transition-[width] duration-300"
                    style={{ height: "0.9em", width: on ? "4em" : "0.9em" }}
                  >
                    {on && (
                      <span
                        key={cycle.n}
                        className="rules-progress absolute inset-y-0 left-0 rounded-full bg-white"
                        style={{ animationDuration: `${AUTO_MS}ms`, animationPlayState: visible ? "running" : "paused" }}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* ── 小組／次輪 Switch ── */}
      <div role="group" aria-label={a11y.switch} className="mt-auto pt-10 sm:pt-14 lg:pt-[clamp(0.75rem,3svh,2.5rem)]">
        {/* 兩格等寬；白色滑塊在底下左右滑動，文字顏色同步淡換 */}
        <div className="relative grid grid-cols-2 rounded-full border-2 border-white p-[3px]">
          <span
            aria-hidden
            className="rules-switch-thumb absolute rounded-full bg-white"
            style={{
              top: 3,
              bottom: 3,
              left: 3,
              width: "calc(50% - 3px)",
              transform: `translateX(${(Object.keys(STAGES) as StageKey[]).indexOf(stageKey) * 100}%)`,
              transition: `transform ${SWITCH_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            }}
          />
          {(Object.keys(STAGES) as StageKey[]).map((k) => {
            const on = k === stageKey;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setStageKey(k)}
                className={`relative rounded-full px-[1.15em] py-[0.35em] ${on ? "text-black" : "text-white hover:text-white/70"}`}
                style={{ transition: `color ${SWITCH_MS}ms ease`, fontFamily: zhFont, fontWeight: 900, fontSize: "0.95rem", letterSpacing: en ? "0.04em" : "0.1em" }}
              >
                {STAGES[k][lang].switchLabel}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes rulesSwap { from { opacity: 0; transform: translateY(0.25em); } to { opacity: 1; transform: none; } }
        .rules-swap { display: inline-block; animation: rulesSwap 0.25s ease-out; }
        @keyframes rulesProgress { from { width: 0; } to { width: 100%; } }
        .rules-progress { animation-name: rulesProgress; animation-timing-function: linear; animation-fill-mode: forwards; }
        @media (prefers-reduced-motion: reduce) { .rules-swap { animation: none; } .rules-switch-thumb { transition: none !important; } }
      `}</style>
    </section>
  );
}

type HotProps = {
  spot: Spot;
  label: string;
  active: Spot | null;
  enter: (s: Spot) => void;
  leave: () => void;
  className?: string;
  style?: CSSProperties;
  /** 被 hover 時墊在底下的白底圓角（沒有自己底色的元素才需要；預設 0.4em） */
  spotRadius?: string;
  children: ReactNode;
};

/** 可 hover／點擊／Tab 的計分板元素；有別的元素在 hover 時自己變淡 */
function Hot({ spot, label, active, enter, leave, className = "", style, spotRadius = "0.4em", children }: HotProps) {
  const lit = active === spot;
  const hasOwnBg = style?.background !== undefined;
  return (
    <button
      type="button"
      aria-label={label}
      aria-describedby="scorebug-rule"
      onMouseEnter={() => enter(spot)}
      onMouseLeave={leave}
      onFocus={() => enter(spot)}
      onBlur={leave}
      onClick={() => enter(spot)}
      className={`absolute cursor-pointer outline-none transition-[filter] duration-200 focus-visible:ring-[0.15em] focus-visible:ring-black/60 ${className}`}
      style={{
        filter: active && !lit ? `brightness(${DIM})` : "none",
        // 被 hover 時：沒有底色的元素墊白底，從黑色遮罩中「亮」出來
        ...(lit && !hasOwnBg ? { background: "#fff", borderRadius: spotRadius } : null),
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/** 媒體查詢（例如是不是手機寬度），視窗改變時自動更新 */
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** 黑色遮罩：蓋住白色底板（圓角跟著外框），亮度與 DIM 一致 */
function BlackOverlay({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-200"
      style={{ borderRadius: "inherit", opacity: on ? 1 - DIM : 0 }}
    />
  );
}

/** 比分膠囊：AWAY 藍（左圓角）、HOME 紅（右圓角）；伸到中央計時器底下 */
function TeamPill({ side, score }: { side: "away" | "home"; score: string }) {
  const away = side === "away";
  return (
    <span
      className={`absolute flex items-center ${away ? "flex-row" : "flex-row-reverse"}`}
      style={{
        [away ? "left" : "right"]: "4.1em",
        top: "1.1em",
        width: "15.4em",
        height: "8.3em",
        borderRadius: away ? "4.15em 0 0 4.15em" : "0 4.15em 4.15em 0",
        background: away ? "linear-gradient(90deg, #4187D9 0%, #536CA4 100%)" : "linear-gradient(90deg, #7E526A 0%, #AA3E3A 100%)",
        padding: away ? "0 0 0 1.6em" : "0 1.6em 0 0",
        gap: "1.7em",
      }}
    >
      <img src={imgBuilding} alt="" draggable={false} style={{ width: "4em", height: "auto" }} />
      <span className="text-white tabular-nums" style={{ fontSize: "2.7em", letterSpacing: "0.06em", lineHeight: 1 }}>{score}</span>
    </span>
  );
}

/** 暫停燈號：實心＝深色長條，空心＝外框 */
function TimeoutLight({ on }: { on: boolean }) {
  return (
    <span
      className="block rounded-full"
      style={{ width: "4.3em", height: "0.5em", background: on ? DARK : "transparent", border: `0.12em solid ${DARK}` }}
    />
  );
}
