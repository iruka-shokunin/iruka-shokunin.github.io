import { useState } from "react";
import { useLang } from "../lang.tsx";
import { Button } from "./ui/button.tsx";
import { DrawingCanvas } from "./DrawingCanvas.tsx";
import { Mascot } from "./Mascot.tsx";

const COLORS = [
  { id: "yellow", value: "#ffe14a" },
  { id: "magenta", value: "#ff2d78" },
  { id: "cyan", value: "#3de7ff" },
  { id: "white", value: "#fffaf3" },
  { id: "ink", value: "#16130f" },
] as const;

export function Hero() {
  const { t } = useLang();
  const [color, setColor] = useState<string>(COLORS[0].value);
  const [clearNonce, setClearNonce] = useState(0);
  const [drawMode, setDrawMode] = useState(
    () => window.matchMedia("(pointer: fine)").matches,
  );

  return (
    <section id="top" data-section="hero" className="relative isolate overflow-hidden bg-[#14110e] text-cream">
      <DrawingCanvas
        color={color}
        enabled={drawMode}
        clearNonce={clearNonce}
        className="absolute inset-0"
      />
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[calc(100svh-4.75rem)] max-w-6xl flex-col justify-between gap-8 px-4 py-8 sm:py-12">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1.3fr)_auto]">
          <div>
            <p className="inline-block -rotate-2 border-[3px] border-ink bg-magenta px-3 py-1 text-xs font-black text-cream">
              {t.heroKicker}
            </p>
            <h1 className="mt-4 font-display text-[clamp(4rem,14vw,8.5rem)] leading-[0.88] text-yellow">
              <span className="block">イルカ</span>
              <span className="block">職人</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream sm:text-lg">{t.heroLead}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/80">{t.heroMore}</p>
            <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="#works">{t.heroWorks}</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-cream bg-transparent text-cream shadow-[4px_4px_0_#ff2d78]">
                <a href="#contact">{t.heroContact}</a>
              </Button>
            </div>
          </div>
          <Mascot
            label={t.mascot}
            className="pointer-events-none h-52 justify-self-center sm:h-64 lg:h-80"
          />
        </div>
        <div className="pointer-events-auto flex flex-col gap-3 border-[3px] border-cream/30 bg-ink/55 p-3 backdrop-blur-[2px] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-bold">{t.heroDraw}</p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex overflow-hidden border-[3px] border-cream">
              <button
                type="button"
                aria-pressed={drawMode}
                onClick={() => setDrawMode(true)}
                className={`min-h-11 px-3 text-xs font-black ${drawMode ? "bg-yellow text-ink" : "bg-ink text-cream"}`}
              >
                {t.heroDrawOn}
              </button>
              <button
                type="button"
                aria-pressed={!drawMode}
                onClick={() => setDrawMode(false)}
                className={`min-h-11 px-3 text-xs font-black ${!drawMode ? "bg-yellow text-ink" : "bg-ink text-cream"}`}
              >
                {t.heroDrawOff}
              </button>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label={t.heroColor}>
              {COLORS.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={t.colors[swatch.id]}
                  aria-pressed={color === swatch.value}
                  onClick={() => setColor(swatch.value)}
                  className="size-9 border-[3px] border-cream"
                  style={{ background: swatch.value, outline: color === swatch.value ? "2px solid #ffe14a" : undefined, outlineOffset: "2px" }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setClearNonce((value) => value + 1)}
              className="min-h-11 border-[3px] border-cream px-3 text-xs font-black"
            >
              {t.heroClear}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
