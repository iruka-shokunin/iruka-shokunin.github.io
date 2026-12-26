import { NEWYEAR } from "../newyear.ts";
import { useLang } from "../lang.tsx";

const FLECKS = [
  { left: "4%", top: "6%", delay: "0s", duration: "14s", size: "9px", color: "#D4A017" },
  { left: "12%", top: "30%", delay: "1.4s", duration: "17s", size: "7px", color: "#C8102E" },
  { left: "21%", top: "12%", delay: "2.8s", duration: "15s", size: "8px", color: "#fffef8" },
  { left: "29%", top: "48%", delay: "0.6s", duration: "18s", size: "10px", color: "#D4A017" },
  { left: "37%", top: "20%", delay: "3.2s", duration: "13s", size: "7px", color: "#C8102E" },
  { left: "45%", top: "64%", delay: "1.1s", duration: "16s", size: "9px", color: "#D4A017" },
  { left: "53%", top: "9%", delay: "4s", duration: "15s", size: "8px", color: "#fffef8" },
  { left: "60%", top: "40%", delay: "2.2s", duration: "17s", size: "11px", color: "#C8102E" },
  { left: "68%", top: "16%", delay: "0.3s", duration: "14s", size: "7px", color: "#D4A017" },
  { left: "76%", top: "56%", delay: "3.6s", duration: "18s", size: "9px", color: "#fffef8" },
  { left: "84%", top: "26%", delay: "1.8s", duration: "13s", size: "8px", color: "#C8102E" },
  { left: "92%", top: "46%", delay: "2.5s", duration: "16s", size: "10px", color: "#D4A017" },
  { left: "9%", top: "74%", delay: "4.4s", duration: "15s", size: "8px", color: "#C8102E" },
  { left: "33%", top: "84%", delay: "0.9s", duration: "17s", size: "9px", color: "#D4A017" },
  { left: "57%", top: "80%", delay: "3s", duration: "14s", size: "7px", color: "#fffef8" },
  { left: "81%", top: "86%", delay: "1.6s", duration: "18s", size: "10px", color: "#C8102E" },
];

export function NewYearBand() {
  if (!NEWYEAR) return null;
  return (
    <div className="ny-band" aria-hidden="true">
      <Kadomatsu />
      <span className="ny-rope" />
      <Kadomatsu />
    </div>
  );
}

export function NewYearFlecks() {
  if (!NEWYEAR) return null;
  return (
    <div className="ny-flecks" aria-hidden="true">
      {FLECKS.map((fleck) => (
        <span
          key={`${fleck.left}-${fleck.top}`}
          style={{
            left: fleck.left,
            top: fleck.top,
            animationDelay: fleck.delay,
            animationDuration: fleck.duration,
            width: fleck.size,
            height: fleck.size,
            background: fleck.color,
          }}
        />
      ))}
    </div>
  );
}

export function NewYearBanner() {
  const { t } = useLang();
  if (!NEWYEAR) return null;
  return (
    <p className="ny-banner mt-3 inline-flex max-w-full items-center gap-2 rounded-full border-4 border-black bg-[#C8102E] px-3 py-1 text-white shadow-[4px_4px_0_#D4A017]">
      <Plum className="size-6 shrink-0" />
      <span className="font-display text-base leading-none sm:text-xl">{t.nyBanner}</span>
      <span className="rounded-full border-2 border-black bg-yellow px-2 py-0.5 font-latin text-xs text-ink">2027</span>
    </p>
  );
}

export function NewYearMascotDecor() {
  if (!NEWYEAR) return null;
  return (
    <>
      <Fan />
      <Kagamimochi />
    </>
  );
}

function Kadomatsu() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="ny-kadomatsu h-9 w-9 shrink-0">
      <path d="M10 44 L14 20 L20 20 L19 44 Z" fill="#3E8E41" stroke="#000" strokeWidth="2" strokeLinejoin="round" />
      <path d="M19 44 L20 12 L28 12 L29 44 Z" fill="#4CAF50" stroke="#000" strokeWidth="2" strokeLinejoin="round" />
      <path d="M29 44 L28 22 L35 22 L38 44 Z" fill="#3E8E41" stroke="#000" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 20 L17 14 L20 20 Z M20 12 L24 5 L28 12 Z M28 22 L31 16 L35 22 Z" fill="#D8EBC8" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 8 C14 2 16 10 22 6 M30 6 C34 2 38 8 42 4" fill="none" stroke="#2E7D32" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="7" y="36" width="34" height="9" rx="2" fill="#C9A15A" stroke="#000" strokeWidth="2" />
      <path d="M7 40 H41" stroke="#000" strokeWidth="1.5" />
    </svg>
  );
}

function Plum({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="16" cy="9" rx="5" ry="6.5" transform={`rotate(${deg} 16 16)`} fill="#FFD6E0" stroke="#000" strokeWidth="1.6" />
      ))}
      <circle cx="16" cy="16" r="3.4" fill="#FFD400" stroke="#000" strokeWidth="1.4" />
    </svg>
  );
}

function Fan() {
  return (
    <svg viewBox="0 0 90 70" aria-hidden="true" className="ny-fan pointer-events-none absolute -top-2 -left-3 z-20 w-11 drop-shadow-[3px_3px_0_#000] sm:-left-8 sm:w-16">
      <path d="M45 64 L8 26 A52 52 0 0 1 82 26 Z" fill="#C8102E" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
      <path d="M45 64 L20 18 M45 64 L45 12 M45 64 L70 18" stroke="#FFD400" strokeWidth="3" />
      <path d="M14 32 A44 44 0 0 1 76 32" fill="none" stroke="#fffef8" strokeWidth="4" />
      <circle cx="45" cy="62" r="4" fill="#FFD400" stroke="#000" strokeWidth="2" />
    </svg>
  );
}

function Kagamimochi() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className="ny-mochi pointer-events-none absolute right-14 -bottom-2 z-20 w-11 drop-shadow-[3px_3px_0_#000] sm:right-24 sm:w-16">
      <ellipse cx="40" cy="62" rx="34" ry="14" fill="#fffef8" stroke="#000" strokeWidth="3.5" />
      <ellipse cx="40" cy="42" rx="24" ry="12" fill="#fffef8" stroke="#000" strokeWidth="3.5" />
      <circle cx="40" cy="22" r="10" fill="#F28C28" stroke="#000" strokeWidth="3" />
      <path d="M40 12 C42 6 48 6 50 9" fill="none" stroke="#2E7D32" strokeWidth="3" strokeLinecap="round" />
      <path d="M6 70 H74" stroke="#C8102E" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
