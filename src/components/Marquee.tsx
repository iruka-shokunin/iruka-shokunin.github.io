import { useLang } from "../lang.tsx";

export function Marquee() {
  const { t } = useLang();
  const items = [...t.marquee, ...t.marquee];

  return (
    <div data-section="marquee" className="marquee border-y-[3px] border-ink bg-yellow text-ink">
      <div className="marquee-track flex w-max items-center">
        {items.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-4 px-4 py-3 text-sm font-black sm:text-base"
            aria-hidden={index >= t.marquee.length ? true : undefined}
          >
            {item}
            <span aria-hidden="true" className="text-magenta">
              ★
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
