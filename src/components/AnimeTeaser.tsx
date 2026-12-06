import { useEffect, useRef, useState } from "react";
import { useLang } from "../lang.tsx";

export function AnimeTeaser() {
  const { lang, t } = useLang();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => {
      /* Autoplay can wait for a tap. The sound button starts playback. */
    });
  }, []);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    void video.play().catch(() => {});
  };

  return (
    <section id="teaser" data-section="teaser" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-12">
        <div className="min-w-0">
          <p className="inline-block -rotate-2 rounded-full border-4 border-black bg-magenta px-3 py-1 text-sm font-black text-white shadow-[4px_4px_0_#000]">
            {t.teaserBadge}
          </p>
          <p className="mt-4 font-grotesk text-5xl leading-none font-bold text-magenta sm:text-6xl">{t.teaserLabel}</p>
          <h2 className="mt-1 font-display text-[1.85rem] leading-[1.4] sm:text-5xl sm:leading-tight">
            {t.teaserTitleLines.map((line, index) => (
              <span key={line} className="pop-ink inline-block whitespace-nowrap">
                {index > 0 && lang === "en" ? "\u00A0" : null}
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed font-bold sm:text-lg">{t.teaserLead}</p>
          <p className="mt-5 inline-block max-w-full rotate-1 rounded-full border-4 border-black bg-yellow px-4 py-2 font-display text-2xl leading-none shadow-[4px_4px_0_#000] sm:text-3xl">
            {t.teaserEnd}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[16rem] sm:max-w-[18rem]">
          <div className="relative overflow-hidden rounded-[1.6rem] border-4 border-black bg-black shadow-[8px_8px_0_#000]">
            <video
              ref={videoRef}
              src="/anime/teaser.mp4"
              poster="/anime/teaser.webp"
              width={540}
              height={946}
              muted
              autoPlay
              loop
              playsInline
              preload="auto"
              className="aspect-[540/946] w-full bg-black object-cover"
            />
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!muted}
              className="absolute bottom-3 left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center rounded-full border-4 border-black bg-yellow px-4 text-sm font-black whitespace-nowrap text-ink shadow-[3px_3px_0_#000]"
            >
              {muted ? t.teaserSoundOn : t.teaserSoundOff}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
