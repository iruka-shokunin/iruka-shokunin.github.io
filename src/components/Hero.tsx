import { useState } from "react";
import { CHRISTMAS } from "../christmas.ts";
import { NEWYEAR } from "../newyear.ts";
import { useLang } from "../lang.tsx";
import { ChristmasBanner, ChristmasMascotDecor } from "./Christmas.tsx";
import { NewYearBanner, NewYearMascotDecor } from "./NewYear.tsx";
import { ShareButton } from "./ShareButton.tsx";
import { Button } from "./ui/button.tsx";
import { DrawingCanvas } from "./DrawingCanvas.tsx";
import { useSecretTap } from "./ViewCounter.tsx";

const SPRAY = ["#3B5BFB", "#FFD400"] as const;

export function Hero() {
  const { t } = useLang();
  const [colorIndex, setColorIndex] = useState(0);
  const [clearNonce, setClearNonce] = useState(0);
  const [drawMode, setDrawMode] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const color = SPRAY[colorIndex] ?? SPRAY[0];
  const onSecretTap = useSecretTap();

  return (
    <section id="top" data-section="hero" className="relative isolate overflow-hidden bg-paper">
      <DrawingCanvas
        color={color}
        enabled={drawMode}
        clearNonce={clearNonce}
        onSwapColor={() => setColorIndex((index) => (index + 1) % SPRAY.length)}
        className="absolute inset-0 z-0"
      />
      <div className="pointer-events-none relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:py-14 lg:grid-cols-2 lg:gap-6">
        <div>
          <p className="inline-block max-w-full -rotate-2 rounded-full border-4 border-black bg-white px-3 py-1 text-xs font-black shadow-[4px_4px_0_#000] sm:text-sm">
            {t.heroKicker}
          </p>
          <ChristmasBanner />
          <NewYearBanner />
          <h1 className="hero-in mt-5 font-display text-[clamp(1.9rem,8.6vw,4.8rem)] leading-[1.28]">
            <span className="block">
              <span className="pop-red inline-block -rotate-1">{t.heroMottoBefore}</span>
              <span className="pop-ink">{t.heroMottoMid}</span>
            </span>
            <span className="pop-yellow mt-1 block w-fit -rotate-1">{t.heroMottoEm}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed font-bold sm:text-lg">{t.heroLead}</p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed font-medium">{t.heroMore}</p>
          <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="#works">{t.heroWorks}</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#contact">{t.heroContact}</a>
            </Button>
            <ShareButton />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[20rem] px-2 py-6 sm:max-w-[24rem]">
          <div className="bob relative">
            <div className={`overflow-hidden rounded-[1.6rem] border-4 border-black bg-yellow shadow-[8px_8px_0_#000] ${CHRISTMAS ? "xmas-frame" : NEWYEAR ? "ny-frame" : ""}`}>
              <img
                src={CHRISTMAS ? "/iruka-santa.webp" : NEWYEAR ? "/iruka-newyear.webp" : "/iruka-hero.webp"}
                alt={CHRISTMAS ? t.xmasMascot : NEWYEAR ? t.nyMascot : t.mascot}
                width={800}
                height={800}
                decoding="async"
                fetchPriority="high"
                className="aspect-square w-full object-cover"
              />
            </div>
            <span
              aria-hidden="true"
              className={`absolute h-7 w-20 border border-black/30 bg-yellow/85 ${CHRISTMAS ? "bottom-5 left-16 -rotate-3" : "-top-3 left-6 -rotate-6"}`}
            />
            <span
              aria-hidden="true"
              className="absolute -right-1 -bottom-2 h-7 w-20 rotate-12 border border-black/30 bg-cyan/80"
            />
            <button
              type="button"
              data-testid="view-stats-est"
              onClick={onSecretTap}
              className="spin-slow pointer-events-auto absolute -bottom-4 -left-2 grid size-20 cursor-default touch-manipulation place-items-center rounded-full border-4 border-black bg-magenta font-latin text-sm text-white shadow-[4px_4px_0_#000]"
            >
              EST. 2003
            </button>
            <span className={`absolute grid size-24 place-items-center ${CHRISTMAS ? "bottom-0 -right-2 sm:-right-8" : "-top-5 -right-3"}`}>
              <svg viewBox="0 0 100 100" className="absolute inset-0 drop-shadow-[3px_3px_0_#000]" aria-hidden="true">
                <polygon
                  points="50,2 61,35 98,35 68,57 79,94 50,72 21,94 32,57 2,35 39,35"
                  fill="#3B5BFB"
                  stroke="#000"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="relative px-2 text-center font-display text-[11px] leading-tight text-white">通信工事</span>
            </span>
            <ChristmasMascotDecor />
            <NewYearMascotDecor />
          </div>
        </div>
      </div>
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <p className="pointer-events-none max-w-md -rotate-1 self-start rounded-full border-4 border-black bg-white px-3 py-1.5 text-xs font-black shadow-[4px_4px_0_#000]">
          {t.heroSprayHint}
        </p>
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex overflow-hidden rounded-full border-4 border-black">
            <button
              type="button"
              aria-pressed={drawMode}
              onClick={() => setDrawMode(true)}
              className={`min-h-11 px-3 text-xs font-black ${drawMode ? "bg-yellow text-ink" : "bg-white"}`}
            >
              {t.heroDrawOn}
            </button>
            <button
              type="button"
              aria-pressed={!drawMode}
              onClick={() => setDrawMode(false)}
              className={`min-h-11 px-3 text-xs font-black ${!drawMode ? "bg-yellow text-ink" : "bg-white"}`}
            >
              {t.heroDrawOff}
            </button>
          </div>
          <div className="flex items-center gap-1" role="group" aria-label={t.heroColor}>
            {SPRAY.map((value, index) => (
              <button
                key={value}
                type="button"
                aria-label={index === 0 ? t.colors.blue : t.colors.yellow}
                aria-pressed={colorIndex === index}
                onClick={() => setColorIndex(index)}
                className="size-9 rounded-full border-4 border-black"
                style={{ background: value, boxShadow: colorIndex === index ? "3px 3px 0 #000" : undefined }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setClearNonce((value) => value + 1)}
            className="min-h-11 rounded-full border-4 border-black bg-white px-3 text-xs font-black shadow-[4px_4px_0_#000]"
          >
            {t.heroClear}
          </button>
        </div>
      </div>
    </section>
  );
}
