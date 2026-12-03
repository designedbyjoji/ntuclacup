import type { Lang } from "@/i18n";
import imgLogoZh from "@/imports/home-page/Logo 2026.svg?url";
import imgLogoEn from "@/imports/home-page/Logo 2026 En.svg?url";
import imgPresentsZh from "@/imports/home-page/Presents ZH.svg?url";
import imgPresentsEn from "@/imports/home-page/Presents ENG.svg?url";

/**
 * 全站共用、有中英兩版的品牌素材與文字
 * （Logo、Presented by 圖片，以及給螢幕閱讀器／Google 讀的替代文字）
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
export const BRAND = {
  zh: {
    logo: imgLogoZh,
    presents: imgPresentsZh,
    name: "Battle LA. 2026 臺大文學院籃球邀請賽",
    host: "Presented by NTU J-LIS Men's Basketball 臺大日文圖資男籃",
  },
  en: {
    logo: imgLogoEn,
    presents: imgPresentsEn,
    name: "Battle LA. 2026 NTU College of Liberal Arts Basketball Invitational",
    host: "Presented by NTU J-LIS Men's Basketball",
  },
} satisfies Record<Lang, { logo: string; presents: string; name: string; host: string }>;

/** 球隊 Instagram（點左下角 Presented by 圖片開啟） */
export const TEAM_INSTAGRAM = "https://www.instagram.com/ntu_jlis_mbc/";
// ══════════════════════════════════════════════════════════════════

/** 分頁標題：「頁名｜Battle LA. 2026 …」（英文用半形 | ） */
export const pageTitle = (lang: Lang, page: string) => `${page}${lang === "en" ? " | " : "｜"}${BRAND[lang].name}`;
