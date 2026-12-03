import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * 中／英文切換
 * ─────────────────────────────────────────────────────────────
 * ● 用法：元件裡 `const { lang } = useLang();`，再用 `TEXT[lang]` 拿對應語言的文字。
 * ● 選了哪個語言會記在瀏覽器（localStorage），換頁、重新整理都會維持。
 * ● 網址加 ?lang=en 或 ?lang=zh 可以直接指定語言（方便分享英文版連結）。
 * ● 也會同步 <html lang>，讓螢幕閱讀器、Google 知道目前是哪種語言。
 */

export type Lang = "zh" | "en";

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const DEFAULT_LANG: Lang = "zh"; // 第一次進站、沒選過語言時顯示的語言
const HTML_LANG: Record<Lang, string> = { zh: "zh-Hant-TW", en: "en" };
// ══════════════════════════════════════════════════════════════════

const STORAGE_KEY = "battlela-lang";
const isLang = (v: unknown): v is Lang => v === "zh" || v === "en";

function initialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (isLang(fromUrl)) return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // 隱私模式等情況讀不到 localStorage：用預設語言
  }
  return DEFAULT_LANG;
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: DEFAULT_LANG,
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // 存不進去也沒關係，只是下次不會記得
    }
  }, [lang]);

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

/** 依目前語言設定分頁標題 */
export function usePageTitle(titles: Record<Lang, string>) {
  const { lang } = useLang();
  const title = titles[lang];
  useEffect(() => {
    document.title = title;
  }, [title]);
}
