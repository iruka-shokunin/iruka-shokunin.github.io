import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLang } from "../lang.tsx";
import { usePrefersReducedMotion } from "../lib/motion.ts";

export function About() {
  const { t } = useLang();

  return (
    <section id="about" data-section="about" className="border-y-[3px] border-ink bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div>
          <p className="text-xs font-black tracking-[0.2em] text-cyan">{t.aboutKicker}</p>
          <h2 className="mt-2 font-display text-4xl leading-none text-yellow sm:text-6xl">{t.aboutTitle}</h2>
          <p className="mt-5 max-w-xl leading-relaxed">{t.aboutBody}</p>
          <p className="mt-3 max-w-xl leading-relaxed text-cream/80">{t.aboutBody2}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <Stat value={<CountUp to={22} />} suffix={t.stats.yearsSuffix} label={t.stats.years} />
          <Stat value={<CountUp to={2003} from={2000} />} suffix={t.stats.startSuffix} label={t.stats.start} />
          <Stat value={t.stats.areaValue} label={t.stats.areaLabel} />
          <Stat value={t.stats.jobsValue} label={t.stats.jobsLabel} placeholder />
          <Stat value={t.stats.licenseValue} label={t.stats.licenseLabel} placeholder className="col-span-2" />
        </dl>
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
    <div className={`border-[3px] border-cream p-3 ${placeholder ? "bg-ink" : "bg-yellow text-ink"} ${className}`}>
      <dt className="text-xs font-black">{label}</dt>
      <dd className={`mt-1 font-display text-3xl leading-none sm:text-4xl ${placeholder ? "text-yellow" : ""}`}>
        {value}
        {suffix ? <span className="text-xl">{suffix}</span> : null}
      </dd>
    </div>
  );
}

function CountUp({ to, from = 0 }: { to: number; from?: number }) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(reduced ? to : from);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (reduced) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started.current) return;
        started.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 900);
          const eased = 1 - (1 - progress) ** 3;
          setValue(Math.round(from + (to - from) * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [from, reduced, to]);

  const shown = reduced ? to : value;
  return <span ref={ref}>{String(shown)}</span>;
}
