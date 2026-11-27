import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLang } from "../lang.tsx";
import { usePrefersReducedMotion } from "../lib/motion.ts";

export function About() {
  const { t } = useLang();

  return (
    <section id="about" data-section="about" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)]">
        <figure className="relative mx-auto w-full max-w-xs -rotate-2">
          <span aria-hidden="true" className="absolute -top-3 left-8 z-10 h-7 w-20 -rotate-6 bg-yellow/90" />
          <div className="rounded-sm border-4 border-black bg-white p-3 pb-12 shadow-[8px_8px_0_#000]">
            <img
              src="/iruka-hero.webp"
              alt={t.mascot}
              width={800}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover object-[50%_32%]"
            />
            <figcaption className="mt-3 text-center text-sm font-black">{t.mascot}</figcaption>
          </div>
          <span className="absolute -right-3 bottom-16 rotate-6 rounded-full border-4 border-black bg-white px-2 py-1 text-xs font-black shadow-[3px_3px_0_#000]">
            2003
          </span>
        </figure>
        <div>
          <p className="font-grotesk text-5xl leading-none font-bold text-magenta sm:text-6xl">{t.aboutKicker}</p>
          <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">
            <span className="pop-ink">{t.aboutTitle}</span>
          </h2>
          <p className="mt-5 max-w-xl leading-relaxed font-medium">{t.aboutBody}</p>
          <p className="mt-3 max-w-xl leading-relaxed font-medium text-ink/80">{t.aboutBody2}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {t.tags.map((tag, index) => (
              <li
                key={tag}
                className={`rounded-full border-4 border-black px-3 py-1 text-sm font-black ${index === 0 ? "bg-yellow shadow-[4px_4px_0_#000]" : "bg-white"}`}
              >
                {tag}
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <Stat value={<SlotNumber value="22" />} suffix={t.stats.yearsSuffix} label={t.stats.years} />
            <Stat value={<SlotNumber value="2003" />} suffix={t.stats.startSuffix} label={t.stats.start} />
            <Stat value={t.stats.areaValue} label={t.stats.areaLabel} />
            <Stat value={t.stats.jobsValue} label={t.stats.jobsLabel} placeholder />
            <Stat value={t.stats.licenseValue} label={t.stats.licenseLabel} placeholder className="col-span-2" />
          </dl>
        </div>
      </div>
    </section>
  );
}

function Stat({
  value,
  suffix,
  label,
  placeholder = false,
  className = "",
}: {
  value: ReactNode;
  suffix?: string;
  label: string;
  placeholder?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border-4 border-black p-3 shadow-[4px_4px_0_#000] ${placeholder ? "bg-white" : "bg-yellow"} ${className}`}
    >
      <dt className="text-xs font-black">{label}</dt>
      <dd className="mt-1 font-display text-3xl leading-none sm:text-4xl">
        {value}
        {suffix ? <span className="font-sans text-base font-black">{suffix}</span> : null}
      </dd>
    </div>
  );
}

function SlotNumber({ value }: { value: string }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setGo(true);
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <span ref={ref} className="inline-flex align-bottom">
      {value.split("").map((char, index) => (
        <SlotDigit key={`${char}-${index}`} digit={Number(char)} go={go} reduced={reduced} delay={index * 90} />
      ))}
    </span>
  );
}

function SlotDigit({
  digit,
  go,
  reduced,
  delay,
}: {
  digit: number;
  go: boolean;
  reduced: boolean;
  delay: number;
}) {
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    if (!go || reduced || Number.isNaN(digit)) return;
    const frame = requestAnimationFrame(() => setSpinning(true));
    return () => cancelAnimationFrame(frame);
  }, [digit, go, reduced]);

  if (reduced || !go || Number.isNaN(digit)) return <span>{digit}</span>;
  const offset = spinning ? digit + 10 : 0;
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <span
        className="block transition-transform duration-1000 ease-out"
        style={{ transform: `translateY(-${offset}em)`, transitionDelay: go ? `${delay}ms` : "0ms" }}
      >
        {Array.from({ length: 20 }, (_, index) => (
          <span key={index} className="block h-[1em]">
            {index % 10}
          </span>
        ))}
      </span>
    </span>
  );
}
