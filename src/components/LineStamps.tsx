import { CHRISTMAS } from "../christmas.ts";
import { NEWYEAR } from "../newyear.ts";
import { liveStoreUrl, stickerSets } from "../data/stickers.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";

const TILT = ["-rotate-2", "rotate-2", "-rotate-1", "rotate-1", "-rotate-3", "rotate-3"] as const;

export function LineStamps() {
  const { lang, t } = useLang();

  return (
    <section id="stickers" data-section="stickers" className="overflow-hidden bg-cyan px-4 py-16 text-white sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className={CHRISTMAS || NEWYEAR ? "relative pr-20 sm:pr-28" : undefined}>
          {CHRISTMAS ? (
            <img
              src="/stamps/santa-dolphin.png"
              alt="ハッピーメリークリスマス！"
              width={324}
              height={320}
              className="pointer-events-none absolute top-0 right-0 h-16 w-16 object-contain sm:h-24 sm:w-24"
            />
          ) : NEWYEAR ? (
            <img
              src="/stamps/newyear.png"
              alt="今年もお世話になりました"
              width={370}
              height={320}
              className="pointer-events-none absolute top-0 right-0 h-16 w-auto object-contain sm:h-24"
            />
          ) : null}
          <p className="font-grotesk text-5xl leading-none font-bold text-yellow sm:text-6xl">{t.stickersKicker}</p>
          <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">
            <span className="pop-yellow">{t.stickersTitle}</span>
          </h2>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stickerSets.map((set, index) => {
            const href = liveStoreUrl(set);
            const title = lang === "ja" ? set.titleJa : set.titleEn;
            const summary = lang === "ja" ? set.summaryJa : set.summaryEn;
            return (
              <li key={set.id}>
                <article
                  className={cn(
                    "flex h-full flex-col rounded-3xl border-4 border-black bg-white p-4 text-black shadow-[8px_8px_0_#000]",
                    TILT[index % TILT.length],
                  )}
                >
                  <div className="mb-3 flex h-32 items-center justify-center rounded-2xl border-4 border-black bg-cream">
                    <img src={set.image} alt={set.imageAlt} className="max-h-28 w-auto object-contain" />
                  </div>
                  <p className="font-latin text-2xl text-magenta">TICKET</p>
                  <h3 className="mt-1 text-lg font-black leading-snug">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed">{summary}</p>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black shadow-[4px_4px_0_#000]"
                    >
                      {t.storeCta}
                    </a>
                  ) : (
                    <p className="mt-4 inline-flex w-fit -rotate-2 rounded-full border-4 border-black bg-magenta px-3 py-1 text-sm font-black text-white">
                      {t.pendingStamp}
                    </p>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
