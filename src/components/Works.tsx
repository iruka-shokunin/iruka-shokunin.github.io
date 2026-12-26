import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { LINE_AUTHOR_NAME, LINE_AUTHOR_URL } from "../data/stickers.ts";
import { works, type Work } from "../data/works.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";
import { Mascot } from "./Mascot.tsx";
import { Button } from "./ui/button.tsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog.tsx";

const FILTERS = ["all", "stamp", "puzzle", "jazz", "video", "writing", "sns"] as const;
type Filter = (typeof FILTERS)[number];

const MOOD = {
  stamp: "wave",
  puzzle: "tile",
  jazz: "note",
  video: "point",
  writing: "note",
  sns: "point",
} as const;

const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-3", "rotate-2"] as const;

export function Works() {
  const { lang, t } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);
  const visible = works.filter((work) => filter === "all" || work.category === filter);
  const active = works.find((work) => work.id === activeId) ?? null;
  const slideIndex = active ? Math.min(slide, active.slides.length - 1) : 0;
  const current = active?.slides[slideIndex];

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSlide((index) => Math.min(active.slides.length - 1, index + 1));
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSlide((index) => Math.max(0, index - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  function openNext() {
    if (!active) return;
    const list = visible.some((work) => work.id === active.id) ? visible : works;
    const index = list.findIndex((work) => work.id === active.id);
    const next = list[(index + 1) % list.length];
    if (!next) return;
    setActiveId(next.id);
    setSlide(0);
  }

  return (
    <section id="works" data-section="works" className="relative overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="font-grotesk text-5xl leading-none font-bold text-magenta sm:text-6xl">{t.worksKicker}</p>
        <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">
          <span className="pop-ink">{t.worksTitle}</span>
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed font-medium">
          {t.worksLead}{" "}
          <a
            href={LINE_AUTHOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-black underline decoration-magenta decoration-2 underline-offset-4"
          >
            {LINE_AUTHOR_NAME}
          </a>
        </p>
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t.worksTitle}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cn(
                "min-h-11 rounded-full border-4 border-black px-3 text-sm font-black shadow-[4px_4px_0_#000]",
                filter === key ? "bg-yellow" : "bg-white",
              )}
            >
              {t.filters[key]}
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="mt-8 rounded-2xl border-4 border-dashed border-black p-6 font-black">{t.worksEmpty}</p>
        ) : (
          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((work, index) => (
              <li key={work.id}>
                <WorkCard
                  work={work}
                  tilt={TILT[index % TILT.length] ?? "-rotate-1"}
                  title={lang === "ja" ? work.titleJa : work.titleEn}
                  summary={lang === "ja" ? work.summaryJa : work.summaryEn}
                  badge={lang === "ja" ? work.badgeJa : work.badgeEn}
                  detailsLabel={t.details}
                  onOpen={() => {
                    setActiveId(work.id);
                    setSlide(0);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActiveId(null);
        }}
      >
        <DialogContent closeLabel={t.close} className="bg-white text-black">
          {active && current ? (
            <div>
              <p className="inline-block rounded-full border-[3px] border-black bg-magenta px-2 py-0.5 text-xs font-black text-white">
                {t.filters[active.category]}
              </p>
              <DialogTitle>{lang === "ja" ? active.titleJa : active.titleEn}</DialogTitle>
              <DialogDescription className="text-black/80">
                {lang === "ja" ? active.summaryJa : active.summaryEn}
              </DialogDescription>
              <div className="mt-4 rounded-2xl border-4 border-black bg-white shadow-[6px_6px_0_#000]">
                <div className="relative h-44 overflow-hidden rounded-t-xl border-b-4 border-black bg-yellow">
                  {active.image ? (
                    <img
                      src={active.image}
                      alt={active.imageAlt ?? ""}
                      className="h-full w-full object-contain p-3"
                    />
                  ) : (
                    <Mascot mood={MOOD[active.category]} className="h-full w-full" />
                  )}
                  <p className="absolute top-3 left-3 -rotate-3 rounded-full border-[3px] border-black bg-white px-2 py-1 text-xs font-black">
                    {lang === "ja" ? active.badgeJa : active.badgeEn}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-black text-ink/60">
                    {slideIndex + 1} / {active.slides.length}
                  </p>
                  <h3 className="mt-1 text-lg font-black">
                    {lang === "ja" ? current.titleJa : current.titleEn}
                  </h3>
                  <p className="mt-2 leading-relaxed">
                    {lang === "ja" ? current.bodyJa : current.bodyEn}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label={t.prev}
                    disabled={slideIndex === 0}
                    onClick={() => setSlide((index) => Math.max(0, index - 1))}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label={t.next}
                    disabled={slideIndex === active.slides.length - 1}
                    onClick={() => setSlide((index) => Math.min(active.slides.length - 1, index + 1))}
                  >
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </div>
                <div className="flex gap-1">
                  {active.slides.map((item, index) => (
                    <button
                      key={item.titleJa}
                      type="button"
                      aria-label={`${index + 1} / ${active.slides.length}`}
                      aria-current={index === slideIndex}
                      className={cn(
                        "size-3 rounded-full border-2 border-black",
                        index === slideIndex ? "bg-magenta" : "bg-white",
                      )}
                      onClick={() => setSlide(index)}
                    />
                  ))}
                </div>
              </div>
              {active.links.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {active.links.map((link) => (
                    <Button key={link.href} asChild>
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {lang === "ja" ? link.labelJa : link.labelEn}
                        <ExternalLink aria-hidden="true" className="size-4" />
                      </a>
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="mt-4 inline-block rounded-full border-4 border-black bg-yellow px-3 py-2 font-black">
                  {lang === "ja" ? active.badgeJa : active.badgeEn}
                </p>
              )}
              <Button className="mt-4 w-full" onClick={openNext}>
                {t.nextWork}
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function WorkCard({
  work,
  tilt,
  title,
  summary,
  badge,
  detailsLabel,
  onOpen,
}: {
  work: Work;
  tilt: string;
  title: string;
  summary: string;
  badge: string;
  detailsLabel: string;
  onOpen: () => void;
}) {
  const { lang } = useLang();
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-3xl border-4 border-black bg-white shadow-[8px_8px_0_#000] transition-[transform,box-shadow] hover:translate-x-0 hover:translate-y-0 hover:rotate-0 hover:shadow-[10px_10px_0_#000]",
        tilt,
      )}
    >
      <div className="relative h-40 overflow-hidden rounded-t-[1.2rem] border-b-4 border-black bg-yellow">
        {work.image ? (
          <img src={work.image} alt={work.imageAlt ?? ""} className="h-full w-full object-contain p-2" />
        ) : (
          <Mascot mood={MOOD[work.category]} className="h-full w-full" />
        )}
        <span className="absolute top-3 left-3 -rotate-3 rounded-full border-[3px] border-black bg-magenta px-2 py-1 text-xs font-black text-white">
          {badge}
        </span>
        <span aria-hidden="true" className="absolute -top-1 right-5 h-5 w-12 rotate-6 bg-yellow/90" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-black leading-snug">{title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed">{summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={onOpen}>
            {detailsLabel}
          </Button>
          {work.links.map((link) => (
            <Button key={link.href} size="sm" variant="ink" asChild>
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {lang === "ja" ? link.labelJa : link.labelEn}
              </a>
            </Button>
          ))}
        </div>
      </div>
    </article>
  );
}
