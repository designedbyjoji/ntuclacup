import type { CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { useLang } from "@/i18n";

/**
 * 「往下繼續探索」捲動提示（樣式同 ntulissa.com 的 ScrollIndicator）
 * ─────────────────────────────────────────────────────────────
 * 白色圓形＋向下箭頭（上下彈跳）＋文字。位置、何時出現／消失、點了要捲去哪，由使用它的地方決定：
 *   onClick：點擊時要做什麼（例如捲到某個位置）
 *   hidden ：true＝點不到、Tab 也跳不進去（淡出動畫請用 style 控制）
 *   style  ：額外樣式，例如跟著捲動淡出
 */

const LABEL = { zh: "", en: "" }; // 畫面上顯示的文字（留空＝只顯示箭頭）
const A11Y_LABEL = { zh: "往下繼續探索", en: "Scroll to explore" }; // 給螢幕閱讀器念的名稱（畫面不顯示文字時也要有）
const TRACKING = "0.3em";

export default function ScrollIndicator({
  onClick,
  hidden = false,
  className = "",
  style,
}: {
  onClick: () => void;
  hidden?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const { lang } = useLang();
  const label = LABEL[lang];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label || A11Y_LABEL[lang]}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`flex flex-col items-center gap-2 ${hidden ? "pointer-events-none" : ""} ${className}`}
      style={style}
    >
      <style>{`
        @keyframes scrollHintBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .scroll-hint-dot { animation: none !important; }
        }
      `}</style>

      {/* 白色圓形 + 向下箭頭 */}
      <span
        className="scroll-hint-dot flex items-center justify-center rounded-full bg-white shadow-lg shadow-black/40"
        style={{ width: "44px", height: "44px", animation: "scrollHintBounce 1.8s ease-in-out infinite" }}
      >
        <ArrowDown className="text-black" size={20} strokeWidth={2.4} />
      </span>

      {/* 文字告示（LABEL 留空就不顯示）*/}
      {label && <span
        className="text-white/70 whitespace-nowrap"
        style={{
          fontFamily: "'Noto Sans TC', sans-serif",
          fontWeight: 700,
          fontSize: "0.7rem",
          letterSpacing: TRACKING,
          paddingLeft: TRACKING, // 補償尾端字距，讓文字視覺置中
          textShadow: "0 2px 10px rgba(0,0,0,0.6)",
        }}
      >
        {label}
      </span>}
    </button>
  );
}
