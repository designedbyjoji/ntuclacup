import type { ReactNode } from "react";

/**
 * 膠囊 Switch：白框、每格等寬，白色滑塊左右滑動，選中的字變黑
 * （同賽制規則頁的小組／次輪 Switch 樣式；用在比分頁的小組／次輪、A／B／C 組）
 */

// ══════════════════════════════════════════════════════════════════
// ✏️ 手動調整區
// ══════════════════════════════════════════════════════════════════
const SWITCH_MS = 320; // 滑塊動畫時間（毫秒）
// ══════════════════════════════════════════════════════════════════

const zhFont = "'Chiron Hei HK Text', 'Noto Sans TC', sans-serif";

type Props<K extends string> = {
  options: { key: K; label: ReactNode }[];
  value: K;
  onChange: (k: K) => void;
  ariaLabel: string;
  className?: string;
};

export default function PillSwitch<K extends string>({ options, value, onChange, ariaLabel, className = "" }: Props<K>) {
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const n = options.length;

  return (
    <div role="group" aria-label={ariaLabel} className={`relative grid rounded-full border-2 border-white p-[3px] ${className}`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      <span
        aria-hidden
        className="pill-switch-thumb absolute rounded-full bg-white"
        style={{
          top: 3,
          bottom: 3,
          left: 3,
          width: `calc((100% - 6px) / ${n})`,
          transform: `translateX(${index * 100}%)`,
          transition: `transform ${SWITCH_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
        }}
      />
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={`relative whitespace-nowrap rounded-full px-[1.1em] py-[0.35em] ${on ? "text-black" : "text-white hover:text-white/70"}`}
            style={{ transition: `color ${SWITCH_MS}ms ease`, fontFamily: zhFont, fontWeight: 700, fontSize: "0.95rem", letterSpacing: "0.1em" }}
          >
            {o.label}
          </button>
        );
      })}
      <style>{`@media (prefers-reduced-motion: reduce) { .pill-switch-thumb { transition: none !important; } }`}</style>
    </div>
  );
}
