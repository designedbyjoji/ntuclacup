import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import ScrollIndicator from "../general/ScrollIndicator";
import imgBuilding from "@/imports/home-page/battleLA2026-building.svg?url";
import imgLetters from "@/imports/home-page/battleLA2026-letters.svg?url"; // BATTLE LA 外框字（在建築後面）
import imgHoops from "@/imports/home-page/battleLA2026-hoops.svg?url";     // 籃框（在建築前面）
import imgLogo from "@/imports/home-page/Logo 2026.svg?url";               // 中間主視覺 Logo
import imgPresents from "@/imports/home-page/Presents.svg?url";            // 左下角 Presented by

/**
 * 首頁 Hero：Battle LA. 2026 臺大文學院籃球邀請賽
 * ─────────────────────────────────────────────────────────────
 * ● 剛進入網頁：只有完整的建築插畫，沒有遮罩、沒有文字。
 * ● 往下滑：畫面先「釘住」不動，插畫慢慢縮小、露出兩側籃框，同時依序出現
 *     黑色漸層遮罩＋籃框與 BATTLE LA 外框字 → 主視覺 Logo → 日期 → 兩個按鈕＋左下角 Presented by
 *   全部出現後再繼續往下捲，Hero 才會離開畫面。往回滑會倒著消失。
 * ● 字級、間距、按鈕樣式沿用 ntulissa.com 首頁的 Battle LA 那頁。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════

// ── 按鈕連結 ──
const LINKS = {
  about: "#about", // 「關於我們」
  rules: "/rules", // 「賽制規則」（獨立頁面）
};

// ── 要捲多長才全部出現（單位：螢幕高度）。數字越大＝出現得越慢 ──
const REVEAL_SCREENS = 1;

// ── 各元素「從捲到哪裡開始出現 → 到哪裡完全出現」（0＝剛開始捲，1＝捲完 REVEAL_SCREENS）──
const REVEAL = {
  zoom: [0, 0.6],      // 插畫縮小（露出兩側籃框）
  overlay: [0, 0.45],  // 黑色漸層遮罩
  extras: [0, 0.45],   // 籃框＋BATTLE LA 外框字
  title: [0.15, 0.55], // 中間主視覺 Logo
  info: [0.35, 0.75],  // 12/6 臺大醫體 點燃戰火
  buttons: [0.5, 0.9], // 兩個按鈕＋左下角 Presented by
  hint: [0.25, 0.5],   // 「往下繼續探索」提示：這段期間淡出（剛進來時是顯示的）
} as const;

// ── 插畫縮放：剛進來放大，滑到底縮回 1（寬度剛好貼滿畫面，兩側不會留白）──
// 起始放大倍率會依螢幕高度自動算：盡量放大，但建築屋頂不會被 Header 蓋住；再用下面的上下限夾住
const ZOOM_START = { min: 1.08, max: 1.3 }; // 電腦版（max 越大＝一開始越大、縮小的感覺越明顯）
const ZOOM_START_MOBILE = 1;               // 手機／平板（直式畫面本來就是高度貼滿，不再放大）
const ROOF_GAP = 90;                       // 一開始屋頂頂端離畫面上緣至少多少 px（Header 高 80）

// ── 黑色漸層遮罩（完全出現時）：由上到下的黑色深淺（0~1；越大越暗）──
const OVERLAY = { top: 0.8, middle: 0.5, bottom: 0.75 };

// 按鈕列固定在「距離畫面底部」的高度。數字越大＝整塊內容越往上。
const BUTTONS_FROM_BOTTOM = "clamp(7.5rem, 25svh, 18rem)";

// ── 字級（clamp(手機最小, 隨螢幕寬度縮放, 大螢幕最大)）──
const SIZE = {
  logo: "clamp(15rem, 36vw, 34rem)",         // 中間主視覺 Logo 寬度
  info: "clamp(0.8rem, 1.1vw, 1.1rem)",     // 12/6 臺大醫體 點燃戰火
  button: "clamp(0.8rem, 1.05vw, 1.05rem)", // 按鈕
  presents: "clamp(150px, 13vw, 220px)",    // 左下角 Presented by 寬度
};

// ── 文字 ──
const TEXT = {
  title: "Battle LA.",
  subtitle: "臺大文學院籃球邀請賽",
  info: "12/6 18:00 臺大醫體 點燃戰火",
  about: "關於我們",
  rules: "賽制規則",
  host: "Presented by NTU J-LIS Men's Basketball 臺大日文圖資男籃",
};
// ══════════════════════════════════════════════════════════════════

const zhFont = "'Noto Sans TC', sans-serif";

// 依捲動進度（CSS 變數 --p，0~1）算出某個元素的出現程度，並淡入＋往上浮
function progress([from, to]: readonly [number, number]) {
  return `clamp(0, (var(--p) - ${from}) / ${to - from}, 1)`;
}

function reveal([from, to]: readonly [number, number], rise = 16): CSSProperties {
  const t = progress([from, to]);
  return {
    opacity: `calc(${t})`,
    transform: `translateY(calc((1 - ${t}) * ${rise}px))`,
    willChange: "opacity, transform",
  };
}

// ── 白色實心 / 白框按鈕 ──
function HeroButton({ href, children, outline, tabIndex }: { href: string; children: ReactNode; outline?: boolean; tabIndex?: number }) {
  return (
    <a
      href={href}
      tabIndex={tabIndex}
      className={`inline-flex items-center justify-center gap-2 sm:gap-3 rounded-full px-4 sm:px-6 py-2 sm:py-2.5 active:scale-95 transition-all duration-200 group whitespace-nowrap ${
        outline ? "border-2 border-white text-white hover:bg-white/10" : "bg-white text-black border-2 border-white hover:bg-white/90"
      }`}
      style={{ fontFamily: zhFont, fontWeight: 700, fontSize: SIZE.button, letterSpacing: "0.1em" }}
    >
      {children}
      <ArrowRight strokeWidth={2.5} className="w-[1.3em] h-[1.3em] group-hover:translate-x-1 transition-transform duration-200" />
    </a>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false); // 按鈕出現了沒（沒出現前點不到、Tab 也跳不進去）
  const [hintGone, setHintGone] = useState(false); // 「往下繼續探索」消失了沒

  // 點「往下繼續探索」：平滑捲到 Hero 全部出現的位置
  const scrollToRevealed = () => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top, behavior: "smooth" });
  };

  // 捲動進度寫進 CSS 變數 --p，畫面用 CSS 計算，不會每捲一下就重畫整個元件
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = el.offsetHeight - window.innerHeight; // 釘住期間可捲的距離
      const p = distance > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / distance)) : 1;
      el.style.setProperty("--p", p.toFixed(4));
      // 起始放大倍率：讓建築放大後屋頂剛好在 Header 下方
      const art = artRef.current;
      let zoom = ZOOM_START_MOBILE;
      if (art && window.matchMedia("(min-width: 1024px)").matches) {
        const buildingH = art.offsetHeight * (819 / 914); // 建築佔整張圖的高度（不受縮放影響）
        const fit = (window.innerHeight - ROOF_GAP) / buildingH;
        zoom = Math.min(ZOOM_START.max, Math.max(ZOOM_START.min, fit));
      }
      el.style.setProperty("--zoom-start", zoom.toFixed(4));
      setRevealed(p >= (REVEAL.buttons[0] + REVEAL.buttons[1]) / 2);
      setHintGone(p >= (REVEAL.hint[0] + REVEAL.hint[1]) / 2);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const overlayGradient = `linear-gradient(to bottom, rgba(0,0,0,${OVERLAY.top}) 0%, rgba(0,0,0,${OVERLAY.middle}) 55%, rgba(0,0,0,${OVERLAY.bottom}) 100%)`;

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className="relative bg-black"
      style={{ height: `${100 * (1 + REVEAL_SCREENS)}svh`, ["--p" as string]: 0 }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* ── 插畫：外框字（後）→ 建築（一直都在）→ 籃框（前）；外框字和籃框往下滑才出現 ──
            三張疊在同一個框裡，比例同原圖 1728×914，建築在框的下方
            電腦版：寬度貼滿、對齊底部，整棟建築完整呈現
            手機／平板：直式畫面改成高度貼滿、左右置中裁切 */}
        <div
          ref={artRef}
          className="hero-art absolute bottom-0 left-1/2 -translate-x-1/2 select-none pointer-events-none"
          style={{
            aspectRatio: "1728 / 914",
            // 往下滑時從底部中央縮小，兩側的籃框跟著露出來
            scale: `calc(var(--zoom-start, 1) - (var(--zoom-start, 1) - 1) * ${progress(REVEAL.zoom)})`,
            transformOrigin: "50% 100%",
            willChange: "scale",
          }}
        >
          <img src={imgLetters} alt="" draggable={false} className="absolute inset-0 w-full h-full" style={reveal(REVEAL.extras, 0)} />
          <img
            src={imgBuilding}
            alt="臺大醫學院體育館插畫"
            draggable={false}
            className="absolute bottom-0 left-0 w-full"
            style={{ height: `${(819 / 914) * 100}%` }}
          />
          <img
            src={imgHoops}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full"
            style={reveal(REVEAL.extras, 0)}
          />
        </div>

        {/* ── 黑色漸層遮罩 ── */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: overlayGradient, ...reveal(REVEAL.overlay, 0) }} />

        {/* ── 中間文字與按鈕 ── */}
        <div className="absolute inset-0 flex justify-center pt-24 sm:pt-28">
          <div
            className="relative z-10 flex flex-col items-center text-center px-5 sm:px-8 self-end"
            style={{ marginBottom: BUTTONS_FROM_BOTTOM }}
          >
            {/* 主視覺 Logo（取代原本的文字標題；文字留給螢幕閱讀器與 Google） */}
            <h1 style={reveal(REVEAL.title, 24)}>
              <img
                src={imgLogo}
                alt=""
                draggable={false}
                className="block h-auto select-none"
                style={{ width: SIZE.logo, filter: "drop-shadow(0 4px 24px rgba(0,0,0,0.6))" }}
              />
              <span className="sr-only">{TEXT.title} {TEXT.subtitle}</span>
            </h1>
            <p
              className="text-white mt-10 sm:mt-[12vh] mb-6 sm:mb-8"
              style={{
                fontFamily: zhFont,
                fontWeight: 700,
                fontSize: SIZE.info,
                letterSpacing: "0.18em",
                textShadow: "0 2px 12px rgba(0,0,0,0.8)",
                ...reveal(REVEAL.info),
              }}
            >
              {TEXT.info}
            </p>
            <div
              className={`flex flex-row flex-wrap items-center justify-center gap-x-[clamp(1.25rem,5vw,5rem)] gap-y-3 ${revealed ? "" : "pointer-events-none"}`}
              style={reveal(REVEAL.buttons)}
            >
              <HeroButton href={LINKS.about} tabIndex={revealed ? undefined : -1}>{TEXT.about}</HeroButton>
              <HeroButton href={LINKS.rules} tabIndex={revealed ? undefined : -1} outline>{TEXT.rules}</HeroButton>
            </div>
          </div>
        </div>

        {/* ── 下方中央：往下繼續探索（開始往下滑就淡出）── */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-6 sm:bottom-8 z-20">
          <ScrollIndicator
            onClick={scrollToRevealed}
            hidden={hintGone}
            style={{ opacity: `calc(1 - ${progress(REVEAL.hint)})`, transform: `translateY(calc(${progress(REVEAL.hint)} * 16px))` }}
          />
        </div>

        {/* ── 左下角：Presented by NTU J-LIS Men's Basketball ── */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
            <img
              src={imgPresents}
              alt={TEXT.host}
              draggable={false}
              className="block h-auto select-none"
              style={{ width: SIZE.presents, ...reveal(REVEAL.buttons, 8) }}
            />
          </div>
        </div>
      </div>

      <style>{`
        /* 手機／平板：高度貼滿 */
        .hero-art { height: 100%; width: auto; }
        /* 電腦版：寬度貼滿 */
        @media (min-width: 1024px) { .hero-art { width: 100%; height: auto; } }
      `}</style>
    </section>
  );
}
