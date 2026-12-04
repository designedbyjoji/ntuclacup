import { useLang } from "@/i18n";
import PillSwitch from "../general/PillSwitch";
import { delaFont, zhFont } from "../rules-page/shared";
import { ROUND_LABEL, type Round } from "./data";

/**
 * 頁面大標＋右邊「小組／次輪」Switch（即時比分、球隊戰績兩頁共用）
 * note：最右邊的小註解（選填；手機會換到下一行）
 */

const ROUNDS: Round[] = ["group", "knockout"];
const TEXT = { zh: "切換賽程階段", en: "Switch stage" };

export default function RoundHeading({ title, round, onChange, note }: { title: string; round: Round; onChange: (r: Round) => void; note?: string }) {
  const { lang } = useLang();
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-10">
      <h1 className="text-white" style={{ fontFamily: delaFont, fontSize: "clamp(2rem, min(4.3vw, 7.5svh), 4.4rem)", letterSpacing: "0.04em", lineHeight: 1.2 }}>
        {title}
      </h1>
      <PillSwitch
        ariaLabel={TEXT[lang]}
        value={round}
        onChange={onChange}
        options={ROUNDS.map((r) => ({ key: r, label: ROUND_LABEL[lang][r] }))}
      />
      {note && (
        <p className="basis-full text-white/85 lg:ml-auto lg:basis-auto lg:self-end lg:pb-[0.6em]" style={{ fontFamily: zhFont, fontWeight: 700, fontSize: "clamp(0.8rem, 0.95vw, 0.95rem)", letterSpacing: "0.12em" }}>
          {note}
        </p>
      )}
    </div>
  );
}
