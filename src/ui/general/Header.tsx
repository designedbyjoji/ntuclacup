import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import imgLogo from "@/imports/home-page/Header Logo 2026.svg?url";
import { useLang, type Lang } from "@/i18n";

/**
 * 全站 Header：左邊 Logo、右邊三個導覽標籤＋中／英切換 Switch
 * 樣式沿用 ntulissa.com 的 Header（Noto Sans TC 粗體、拉開字距、捲動後變半透明黑底）
 * 手機：中／英切換放在選單按鈕旁邊，不用打開選單就切得到。
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════

// ── 導覽標籤：改 label 就是改文字，href 是點下去要去的地方 ──
// 「/scores」「/rules」「/venue」是獨立頁面；「/#xxx」是首頁上的區塊（從其他頁面點也會回到首頁）
const NAV_ITEMS = [
  { label: { zh: "完整比分", en: "SCORES" }, href: "/scores" },
  { label: { zh: "賽制規則", en: "RULES" }, href: "/rules" },
  { label: { zh: "場館交通", en: "TRAFFIC" }, href: "/venue" },
];

// ── 中／英切換 Switch 上的字 ──
const LANG_OPTIONS: { key: Lang; label: string; htmlLang: string }[] = [
  { key: "zh", label: "中", htmlLang: "zh-Hant" },
  { key: "en", label: "EN", htmlLang: "en" },
];
const SWITCH_MS = 320; // 滑塊動畫時間（毫秒；同賽制規則頁的 Switch）

// ── 其他文字（螢幕閱讀器用）──
const TEXT = {
  zh: { home: "Battle LA. 2026 首頁", nav: "主要導覽", open: "開啟選單", close: "關閉選單" },
  en: { home: "Battle LA. 2026 Home", nav: "Main navigation", open: "Open menu", close: "Close menu" },
};

// ── Logo：寬度（px），高度等比例縮放 ──
const LOGO_WIDTH = 150;        // 電腦版（同系學會官網）
const LOGO_WIDTH_MOBILE = 120; // 手機／平板（< 1024px）

const NAV_TRACKING = { zh: "0.32em", en: "0.2em" }; // 導覽字距
const NAV_FONT_SIZE = "0.9rem"; // 導覽字級（同系學會官網）
// ══════════════════════════════════════════════════════════════════

const zhFont = "'Noto Sans TC', sans-serif";

export default function Header() {
  const { lang } = useLang();
  const t = TEXT[lang];
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 視窗放大回電腦版時，自動收起手機選單
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const close = () => { if (mq.matches) setMobileOpen(false); };
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || mobileOpen ? "bg-[#090909]/90 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      {/* 底下那條細線只跨內容寬度（和 Logo、導覽對齊），不是整個畫面 */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
      <div className="min-h-[80px] flex items-center justify-between border-b border-white/25">
        {/* ── Logo ── */}
        <a href="/" className="flex items-center shrink-0" aria-label={t.home}>
          <img
            src={imgLogo}
            alt="Battle LA. 2026"
            draggable={false}
            className="object-contain h-auto w-[var(--logo-w-m)] lg:w-[var(--logo-w)]"
            style={{ ["--logo-w" as string]: `${LOGO_WIDTH}px`, ["--logo-w-m" as string]: `${LOGO_WIDTH_MOBILE}px` }}
          />
        </a>

        {/* ── 電腦版導覽 ── */}
        <nav className="hidden lg:flex items-center gap-3 ml-auto" aria-label={t.nav}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-4 py-2.5 text-white/80 hover:text-white transition-colors duration-200 rounded-md hover:bg-white/5 whitespace-nowrap"
              style={{ fontFamily: zhFont, fontWeight: 700, fontSize: NAV_FONT_SIZE, letterSpacing: NAV_TRACKING[lang] }}
            >
              {item.label[lang]}
            </a>
          ))}
        </nav>

        {/* ── 中／英切換（電腦版在導覽右邊；手機在選單按鈕左邊）── */}
        <div className="flex items-center gap-3 ml-auto lg:ml-5">
          <LangSwitch />

          {/* ── 手機：選單按鈕 ── */}
          <button
            type="button"
            className="lg:hidden text-white/70 hover:text-white p-2 -mr-2"
            aria-label={mobileOpen ? t.close : t.open}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      </div>

      {/* ── 手機選單 ── */}
      {mobileOpen && (
        <nav className="lg:hidden border-t border-white/8 px-4 sm:px-6 py-3" aria-label={t.nav}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-white/75 hover:text-white transition-colors"
              style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "0.95rem", letterSpacing: NAV_TRACKING[lang] }}
            >
              {item.label[lang]}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

/** 中／英切換 Switch：兩格等寬，白色滑塊左右滑動（同賽制規則頁的小組／次輪 Switch） */
function LangSwitch() {
  const { lang, setLang } = useLang();
  const index = LANG_OPTIONS.findIndex((o) => o.key === lang);

  return (
    <div role="group" aria-label="語言 Language" className="relative grid grid-cols-2 rounded-full border-2 border-white/80 p-[3px]">
      <span
        aria-hidden
        className="lang-switch-thumb absolute rounded-full bg-white"
        style={{
          top: 3,
          bottom: 3,
          left: 3,
          width: "calc(50% - 3px)",
          transform: `translateX(${index * 100}%)`,
          transition: `transform ${SWITCH_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
        }}
      />
      {LANG_OPTIONS.map((o) => {
        const on = o.key === lang;
        return (
          <button
            key={o.key}
            type="button"
            lang={o.htmlLang}
            aria-pressed={on}
            onClick={() => setLang(o.key)}
            className={`relative rounded-full min-w-[2.6em] px-[0.8em] py-[0.3em] ${on ? "text-black" : "text-white/80 hover:text-white"}`}
            style={{ transition: `color ${SWITCH_MS}ms ease`, fontFamily: zhFont, fontWeight: 700, fontSize: "0.8rem", letterSpacing: "0.06em", lineHeight: 1.3 }}
          >
            {o.label}
          </button>
        );
      })}
      <style>{`@media (prefers-reduced-motion: reduce) { .lang-switch-thumb { transition: none !important; } }`}</style>
    </div>
  );
}
