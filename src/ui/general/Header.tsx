import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import imgLogo from "@/imports/home-page/Header Logo 2026.svg?url";

/**
 * 全站 Header：左邊 Logo、右邊四個導覽標籤
 * 樣式沿用 ntulissa.com 的 Header（Noto Sans TC 粗體、拉開字距、捲動後變半透明黑底）
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════

// ── 導覽標籤：改 label 就是改文字，href 是點下去要去的地方 ──
// 「/rules」是獨立頁面；「/#xxx」是首頁上的區塊（從其他頁面點也會回到首頁）
const NAV_ITEMS = [
  { label: "關於我們", href: "/#about" },
  { label: "完整比分", href: "/#scores" },
  { label: "賽制規則", href: "/rules" },
  { label: "場館交通", href: "/#venue" },
];

// ── Logo：寬度（px），高度等比例縮放 ──
const LOGO_WIDTH = 150;        // 電腦版（同系學會官網）
const LOGO_WIDTH_MOBILE = 120; // 手機／平板（< 1024px）

const NAV_TRACKING = "0.32em"; // 導覽字距
const NAV_FONT_SIZE = "0.9rem"; // 導覽字級（同系學會官網）
// ══════════════════════════════════════════════════════════════════

const zhFont = "'Noto Sans TC', sans-serif";

export default function Header() {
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
        <a href="/" className="flex items-center shrink-0" aria-label="Battle LA. 2026 首頁">
          <img
            src={imgLogo}
            alt="Battle LA. 2026"
            draggable={false}
            className="object-contain h-auto w-[var(--logo-w-m)] lg:w-[var(--logo-w)]"
            style={{ ["--logo-w" as string]: `${LOGO_WIDTH}px`, ["--logo-w-m" as string]: `${LOGO_WIDTH_MOBILE}px` }}
          />
        </a>

        {/* ── 電腦版導覽 ── */}
        <nav className="hidden lg:flex items-center gap-3 ml-auto" aria-label="主要導覽">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-4 py-2.5 text-white/80 hover:text-white transition-colors duration-200 rounded-md hover:bg-white/5 whitespace-nowrap"
              style={{ fontFamily: zhFont, fontWeight: 700, fontSize: NAV_FONT_SIZE, letterSpacing: NAV_TRACKING }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* ── 手機：選單按鈕 ── */}
        <button
          type="button"
          className="lg:hidden text-white/70 hover:text-white p-2 -mr-2"
          aria-label={mobileOpen ? "關閉選單" : "開啟選單"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      </div>

      {/* ── 手機選單 ── */}
      {mobileOpen && (
        <nav className="lg:hidden border-t border-white/8 px-4 sm:px-6 py-3" aria-label="主要導覽">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-3 text-white/75 hover:text-white transition-colors"
              style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "0.95rem", letterSpacing: NAV_TRACKING }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
