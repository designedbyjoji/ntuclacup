import imgBuilding from "@/imports/home-page/battleLA2026-building.svg?url";
import imgLetters from "@/imports/home-page/battleLA2026-letters.svg?url";
import imgHoops from "@/imports/home-page/battleLA2026-hoops.svg?url";

/**
 * 內頁共用背景：首頁那張體育館插畫（外框字＋建築＋籃框）壓暗，固定在畫面後面。
 * 比例同原圖 1728×914，蓋滿畫面、對齊底部。
 * darken：壓暗程度（0~1；越大越暗）
 */
export default function PageBackground({ darken = 0.72 }: { darken?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden select-none" style={{ containerType: "size" }}>
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2"
        style={{ width: "max(100cqw, 100cqh * 1728 / 914)", aspectRatio: "1728 / 914" }}
      >
        <img src={imgLetters} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
        <img src={imgBuilding} alt="" draggable={false} className="absolute bottom-0 left-0 w-full" style={{ height: `${(819 / 914) * 100}%` }} />
        <img src={imgHoops} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, rgba(0,0,0,0.95) 0, rgba(0,0,0,${darken}) 22%, rgba(0,0,0,${darken}) 100%)` }} />
    </div>
  );
}
