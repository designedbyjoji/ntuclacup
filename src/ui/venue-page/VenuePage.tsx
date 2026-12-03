import { ArrowRight, MapPin, type LucideIcon } from "lucide-react";
import Header from "../general/Header";
import PageBackground from "../general/PageBackground";
import { RED, delaFont, zhFont } from "../rules-page/shared";
import { useLang, usePageTitle, type Lang } from "@/i18n";
import { BRAND, pageTitle } from "../general/brand";
import { PresentsLink } from "../general/PresentsLink";
import imgRedLine from "@/imports/Traffic/Red Line.png?url";   // 捷運淡水信義線 R 標誌
import imgBlueLine from "@/imports/Traffic/Blue Line.png?url"; // 捷運板南線 BL 標誌
import imgBus from "@/imports/Traffic/Bus.svg?url";             // 公車標誌

/**
 * 「場館交通」獨立頁面（/venue）
 * ─────────────────────────────────────────────────────────────
 * 背景：同其他內頁，壓暗的體育館插畫。
 * 左卡：Google 地圖（深色濾鏡），左上角場館名牌
 * 右卡：大眾運輸方式（捷運兩站＋公車），圓章顏色對應捷運路線色
 * 右下角：「Google 地圖導航」按鈕，另開新分頁
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const BG_DARKEN = 0.72; // 背景插畫壓暗程度（0~1；越大越暗）
const MAP_QUERY = "臺大醫學院體育館"; // 地圖與導航用的搜尋字（地圖釘位置不對就改這裡；中英文版共用）

// ── 文字（中／英）──
const TEXT = {
  zh: {
    title: "場館交通",
    routesTitle: "交通方式",
    venue: "臺大醫學院體育館",
    address: "臺北市中正區仁愛路一段 1 號（臺大醫學院內）",
    when: "12/6 18:00 開打",
    nav: "Google 地圖導航",
    map: "地圖",
    newTab: "（另開新分頁）",
  },
  en: {
    title: "TRAFFIC",
    routesTitle: "GETTING HERE",
    venue: "NTU College of Medicine Gymnasium",
    address: "No. 1, Sec. 1, Ren'ai Rd., Zhongzheng Dist., Taipei",
    when: "Tip-off Dec 6, 18:00",
    nav: "Directions on Google Maps",
    map: "map",
    newTab: " (opens in a new tab)",
  },
};

// ── 交通方式：每一項 = 標誌、標題、說明（可多行）──
// 標誌二選一：img＝標誌圖片（放在 imports/Traffic）；icon＋color＝lucide 圖示圓章
type RouteText = { alt?: string; title: string; lines: string[] };
type Route = { key: string; text: Record<Lang, RouteText> } & ({ img: string } | { icon: LucideIcon; color: string });
const ROUTES: Route[] = [
  {
    key: "red",
    img: imgRedLine,
    text: {
      zh: { alt: "淡水信義線", title: "臺大醫院站", lines: ["淡水信義線，2 號出口，步行約 5–10 分鐘"] },
      en: { alt: "Tamsui–Xinyi Line", title: "NTU Hospital Station", lines: ["Tamsui–Xinyi Line, Exit 2, about a 5–10 min walk"] },
    },
  },
  {
    key: "blue",
    img: imgBlueLine,
    text: {
      zh: { alt: "板南線", title: "善導寺站", lines: ["板南線，2 號出口，步行約 10 分鐘"] },
      en: { alt: "Bannan Line", title: "Shandao Temple Station", lines: ["Bannan Line, Exit 2, about a 10 min walk"] },
    },
  },
  {
    key: "bus",
    img: imgBus,
    text: {
      zh: { alt: "公車", title: "公車", lines: ["「臺大醫院」站下車", "15、22、37、208、227、648、中山幹線等"] },
      en: { alt: "Bus", title: "Bus", lines: ["Get off at \"NTU Hospital\"", "Routes 15, 22, 37, 208, 227, 648, Zhongshan Main Line, etc."] },
    },
  },
];

// 地圖深色濾鏡（不要深色就改成 "none"）
const MAP_FILTER = "invert(0.92) hue-rotate(180deg) saturate(0.6) brightness(0.95)";
// ══════════════════════════════════════════════════════════════════

const q = encodeURIComponent(MAP_QUERY);
const MAP_EMBED: Record<Lang, string> = {
  zh: `https://www.google.com/maps?q=${q}&z=17&hl=zh-TW&output=embed`,
  en: `https://www.google.com/maps?q=${q}&z=17&hl=en&output=embed`, // hl=en：地圖上的字改英文
};
const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${q}`;
const bodyFont = "'Noto Sans TC', sans-serif";

export default function VenuePage() {
  const { lang } = useLang();
  const en = lang === "en";
  const t = TEXT[lang];
  const brand = BRAND[lang];
  usePageTitle({ zh: pageTitle("zh", TEXT.zh.title), en: pageTitle("en", "Traffic") });

  return (
    <>
      <Header />
      {/* 電腦版：整頁剛好一個畫面高（太矮的螢幕最低 620px，超過才捲） */}
      <main className="relative min-h-[100svh] bg-black lg:flex lg:h-[100svh] lg:min-h-[620px] lg:flex-col">
        <PageBackground darken={BG_DARKEN} />

        <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:pt-[calc(80px+clamp(1rem,4svh,3rem))] lg:pb-[clamp(1rem,3svh,2rem)]">
          <h1 className="text-white" style={{ fontFamily: delaFont, fontSize: "clamp(2rem, min(4.3vw, 7.5svh), 4.4rem)", letterSpacing: "0.04em", lineHeight: 1.2 }}>
            {t.title}
          </h1>

          <div className="mt-8 sm:mt-12 grid gap-6 lg:mt-[clamp(1rem,3.5svh,3rem)] lg:min-h-0 lg:flex-1 lg:gap-9 lg:grid-cols-[1.42fr_1fr]">
            {/* ── 左：地圖 ── */}
            <section aria-label={`${t.venue} ${t.map}`} className="relative overflow-hidden rounded-[1.75rem] border-2 border-white/90 bg-[#111] aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-0">
              <iframe
                title={`${t.venue} Google Maps`}
                src={MAP_EMBED[lang]}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
                style={{ filter: MAP_FILTER }}
              />
              {/* 左上角場館名牌 */}
              <div className="pointer-events-none absolute left-3 top-3 sm:left-5 sm:top-5 flex flex-col items-start gap-2">
                <span className="inline-flex items-center gap-2 rounded-[0.5rem] bg-white px-3 py-1.5 text-black shadow-lg" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "clamp(0.95rem, 1.3vw, 1.25rem)", letterSpacing: en ? "0.03em" : "0.08em" }}>
                  <MapPin strokeWidth={2.75} className="h-[1.1em] w-[1.1em]" style={{ color: RED }} />
                  {t.venue}
                </span>
                <span className="rounded-[0.4rem] bg-black/80 px-2.5 py-1 text-white backdrop-blur" style={{ fontFamily: bodyFont, fontWeight: 500, fontSize: "clamp(0.8rem, 1vw, 1rem)", letterSpacing: "0.06em" }}>
                  {t.when}
                </span>
              </div>
            </section>

            {/* ── 右：交通方式 ── */}
            <section className="flex h-full flex-col rounded-[1.75rem] border-2 border-white/90 px-5 sm:px-8 lg:px-[6%] pt-8 sm:pt-10 pb-8 sm:pb-10 lg:min-h-0 lg:pt-[clamp(1.25rem,4.5svh,3rem)] lg:pb-[clamp(1rem,3.5svh,2.5rem)]">
              <h2 className="text-center text-white" style={{ fontFamily: delaFont, fontSize: "clamp(1.4rem, min(2.5vw, 4.6svh), 2.6rem)", letterSpacing: en ? "0.06em" : "0.12em", paddingLeft: en ? "0.06em" : "0.12em" }}>
                {t.routesTitle}
              </h2>
              <p className="mt-3 text-center text-white/70" style={{ fontFamily: bodyFont, fontWeight: 500, fontSize: "clamp(0.8rem, min(0.95vw, 1.9svh), 0.95rem)", letterSpacing: "0.06em" }}>
                {t.address}
              </p>

              <ol className="venue-list mt-6 flex flex-1 flex-col justify-around gap-5 lg:mt-[clamp(0.75rem,3svh,2rem)] lg:min-h-0 lg:gap-[clamp(0.6rem,2svh,1.5rem)] lg:overflow-y-auto lg:pr-1">
                {ROUTES.map((route) => {
                  const rt = route.text[lang];
                  return (
                    <li key={route.key} className="flex items-start gap-4">
                      <RouteMark route={route} alt={rt.alt ?? rt.title} />
                      <div className="min-w-0 pt-0.5">
                        <h3 className="text-white" style={{ fontFamily: zhFont, fontWeight: 900, fontSize: "clamp(1.05rem, min(1.35vw, 2.6svh), 1.35rem)", letterSpacing: en ? "0.03em" : "0.1em" }}>
                          {rt.title}
                        </h3>
                        {rt.lines.map((line) => (
                          <p key={line} className="mt-1 text-white/75" style={{ fontFamily: bodyFont, fontWeight: 500, fontSize: "clamp(0.85rem, min(0.98vw, 2svh), 1rem)", letterSpacing: "0.04em", lineHeight: 1.55 }}>
                            {line}
                          </p>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>

          {/* 最下面一列：左 Presented by、右「Google 地圖導航」按鈕 */}
          <div className="mt-12 flex items-center justify-between gap-4 lg:mt-[clamp(0.75rem,2.5svh,2rem)]">
            <PresentsLink src={brand.presents} alt={brand.host} style={{ width: "clamp(140px, min(13vw, 22svh), 220px)" }} />
            <a
              href={MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.nav}${t.newTab}`}
              className="group inline-flex shrink-0 items-center gap-2 sm:gap-3 rounded-full border-2 border-white bg-white px-4 sm:px-6 py-2 sm:py-2.5 text-black whitespace-nowrap transition-all duration-200 hover:bg-white/90 active:scale-95"
              style={{ fontFamily: bodyFont, fontWeight: 700, fontSize: "clamp(0.85rem, 1.05vw, 1.05rem)", letterSpacing: en ? "0.04em" : "0.1em" }}
            >
              {t.nav}
              <ArrowRight strokeWidth={2.5} className="h-[1.3em] w-[1.3em] transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </main>

      {/* 捲軸：細、半透明白（同完整比分頁） */}
      <style>{`
        .venue-list { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.35) transparent; }
        .venue-list::-webkit-scrollbar { width: 6px; }
        .venue-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.35); border-radius: 999px; }
      `}</style>
    </>
  );
}

const MARK_SIZE = "clamp(2.6rem, min(3.4vw, 6.4svh), 3.6rem)";

/** 每一項左邊的標誌：有 img 就用圖片，否則用圓章＋圖示 */
function RouteMark({ route, alt }: { route: Route; alt: string }) {
  if ("img" in route) {
    return <img src={route.img} alt={alt} draggable={false} className="block shrink-0 select-none object-contain" style={{ width: MARK_SIZE, height: MARK_SIZE }} />;
  }
  const Icon = route.icon;
  return (
    <span role="img" aria-label={alt} className="flex shrink-0 items-center justify-center rounded-full text-white" style={{ background: route.color, width: MARK_SIZE, height: MARK_SIZE }}>
      <Icon strokeWidth={2.25} className="h-1/2 w-1/2" />
    </span>
  );
}
