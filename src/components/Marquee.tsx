import { CHRISTMAS } from "../christmas.ts";
import { NEWYEAR } from "../newyear.ts";
import { useLang } from "../lang.tsx";

export function Marquee() {
  const { t } = useLang();
  const items = [...t.marquee, ...t.marquee];

  return (
    <div data-section="marquee" className="relative z-10 -my-2 overflow-hidden py-6">
      <div className="marquee -mx-[8%] w-[116%] -rotate-3 border-y-4 border-black bg-black text-yellow">
        <div className="marquee-track flex w-max items-center">
          {items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-4 px-4 py-3 text-sm font-black sm:text-lg"
              aria-hidden={index >= t.marquee.length ? true : undefined}
            >
              {item}
              <span aria-hidden="true">★</span>
              {CHRISTMAS ? (
                <span aria-hidden="true" className="text-white">
                  ❄
                </span>
              ) : NEWYEAR ? (
                <span aria-hidden="true" className="text-white">
                  ❀
                </span>
              ) : null}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
