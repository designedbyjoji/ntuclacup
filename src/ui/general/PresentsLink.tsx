import type { CSSProperties } from "react";
import { TEAM_INSTAGRAM } from "./brand";

/** 左下角「Presented by」圖片，點擊開啟球隊 Instagram */
export function PresentsLink({ src, alt, style }: { src: string; alt: string; style?: CSSProperties }) {
  return (
    <a
      href={TEAM_INSTAGRAM}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${alt} – Instagram`}
      className="pointer-events-auto block w-fit transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm"
      style={style}
    >
      <img src={src} alt={alt} draggable={false} className="block h-auto w-full select-none" />
    </a>
  );
}
