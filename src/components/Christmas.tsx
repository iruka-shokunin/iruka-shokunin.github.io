import { CHRISTMAS } from "../christmas.ts";
import { useLang } from "../lang.tsx";

const BULBS = ["#FF3333", "#FFD400", "#1F8A3B", "#fffef8", "#3B5BFB", "#F2C200"] as const;

const FLAKES = [
  { left: "3%", top: "4%", delay: "0s", duration: "13s", size: "10px" },
  { left: "11%", top: "18%", delay: "1.5s", duration: "16s", size: "7px" },
  { left: "18%", top: "42%", delay: "3s", duration: "12s", size: "12px" },
  { left: "26%", top: "8%", delay: "0.6s", duration: "17s", size: "8px" },
  { left: "33%", top: "55%", delay: "2.2s", duration: "14s", size: "9px" },
  { left: "40%", top: "28%", delay: "4s", duration: "15s", size: "11px" },
  { left: "47%", top: "70%", delay: "1s", duration: "13s", size: "7px" },
  { left: "54%", top: "12%", delay: "3.4s", duration: "18s", size: "10px" },
  { left: "61%", top: "36%", delay: "0.4s", duration: "14s", size: "8px" },
  { left: "68%", top: "62%", delay: "2.6s", duration: "16s", size: "12px" },
  { left: "75%", top: "6%", delay: "1.2s", duration: "15s", size: "7px" },
  { left: "82%", top: "48%", delay: "3.8s", duration: "12s", size: "10px" },
  { left: "90%", top: "22%", delay: "0.8s", duration: "17s", size: "8px" },
  { left: "7%", top: "76%", delay: "2s", duration: "15s", size: "9px" },
  { left: "22%", top: "88%", delay: "4.4s", duration: "13s", size: "11px" },
  { left: "51%", top: "84%", delay: "1.8s", duration: "16s", size: "8px" },
  { left: "86%", top: "78%", delay: "3.2s", duration: "14s", size: "10px" },
  { left: "15%", top: "60%", delay: "5s", duration: "18s", size: "7px" },
  { left: "72%", top: "30%", delay: "2.8s", duration: "13s", size: "9px" },
  { left: "95%", top: "52%", delay: "0.2s", duration: "15s", size: "8px" },
];

export function ChristmasLights() {
  if (!CHRISTMAS) return null;
  return (
    <div className="xmas-lights" aria-hidden="true">
      <Wreath />
      {Array.from({ length: 12 }, (_, index) => (
        <span
          key={index}
          className="xmas-bulb"
          style={{
            background: BULBS[index % BULBS.length],
            animationDelay: `${(index % 5) * 0.18}s`,
          }}
        />
      ))}
      <Wreath />
    </div>
  );
}

export function ChristmasSnow() {
  if (!CHRISTMAS) return null;
  return (
    <div className="xmas-snow" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={`${flake.left}-${flake.top}`}
          style={{
            left: flake.left,
            top: flake.top,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
          }}
        />
      ))}
    </div>
  );
}

export function ChristmasBanner() {
  const { t } = useLang();
  if (!CHRISTMAS) return null;
  return (
    <p className="xmas-banner mt-3 inline-flex max-w-full items-center gap-2 rounded-full border-4 border-black bg-magenta px-3 py-1 text-white shadow-[4px_4px_0_#1F8A3B]">
      <Holly className="size-6 shrink-0" />
      <span className="font-display text-base leading-none sm:text-xl">{t.xmasBanner}</span>
    </p>
  );
}

export function ChristmasMascotDecor() {
  if (!CHRISTMAS) return null;
  return (
    <>
      <SantaHat />
      <Tree />
      <Gifts />
    </>
  );
}

function SantaHat() {
  return (
    <svg viewBox="0 0 140 110" aria-hidden="true" className="xmas-hat pointer-events-none absolute -top-9 left-[30%] z-20 w-[40%] drop-shadow-[3px_3px_0_#000]">
      <path
        d="M34 78 C28 48 46 22 78 16 C96 28 108 46 104 78 Z"
        fill="#FF3333"
        stroke="#000"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <ellipse cx="70" cy="82" rx="48" ry="16" fill="#fffef8" stroke="#000" strokeWidth="5" />
      <circle cx="104" cy="22" r="14" fill="#fffef8" stroke="#000" strokeWidth="5" />
    </svg>
  );
}

function Tree() {
  return (
    <svg viewBox="0 0 80 100" aria-hidden="true" className="xmas-tree pointer-events-none absolute top-6 -left-1 z-20 w-12 drop-shadow-[3px_3px_0_#000] sm:-left-6 sm:w-16">
      <polygon points="40,4 70,38 10,38" fill="#1F8A3B" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="40,26 76,64 4,64" fill="#187233" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="40,50 80,90 0,90" fill="#1F8A3B" stroke="#000" strokeWidth="4" strokeLinejoin="round" />
      <rect x="32" y="88" width="16" height="10" rx="1" fill="#6B3A1F" stroke="#000" strokeWidth="3" />
      <circle cx="40" cy="22" r="4" fill="#FFD400" stroke="#000" strokeWidth="2" />
      <circle cx="28" cy="52" r="4" fill="#FF3333" stroke="#000" strokeWidth="2" />
      <circle cx="52" cy="58" r="4" fill="#FFD400" stroke="#000" strokeWidth="2" />
      <circle cx="36" cy="74" r="4" fill="#3B5BFB" stroke="#000" strokeWidth="2" />
    </svg>
  );
}

function Gifts() {
  return (
    <svg viewBox="0 0 90 70" aria-hidden="true" className="xmas-gifts pointer-events-none absolute -right-1 bottom-1 z-20 w-12 drop-shadow-[3px_3px_0_#000] sm:-right-16 sm:bottom-8 sm:w-20">
      <rect x="4" y="24" width="36" height="30" rx="3" fill="#FF3333" stroke="#000" strokeWidth="4" />
      <rect x="18" y="24" width="8" height="30" fill="#FFD400" stroke="#000" strokeWidth="3" />
      <rect x="4" y="34" width="36" height="8" fill="#FFD400" stroke="#000" strokeWidth="3" />
      <path d="M22 24 C14 8 4 14 10 22" fill="none" stroke="#FFD400" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 24 C30 8 40 14 34 22" fill="none" stroke="#FFD400" strokeWidth="4" strokeLinecap="round" />
      <rect x="44" y="34" width="40" height="28" rx="3" fill="#1F8A3B" stroke="#000" strokeWidth="4" />
      <rect x="60" y="34" width="8" height="28" fill="#FFD400" stroke="#000" strokeWidth="3" />
      <rect x="44" y="44" width="40" height="8" fill="#FFD400" stroke="#000" strokeWidth="3" />
    </svg>
  );
}

function Holly({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M6 18 C2 8 14 4 16 14 C18 4 30 8 26 18 C30 26 18 30 16 20 C14 30 2 26 6 18 Z" fill="#1F8A3B" stroke="#000" strokeWidth="2" />
      <circle cx="16" cy="18" r="3.2" fill="#FF3333" stroke="#000" strokeWidth="1.6" />
      <circle cx="11" cy="15" r="2.4" fill="#FF3333" stroke="#000" strokeWidth="1.4" />
      <circle cx="21" cy="15" r="2.4" fill="#FF3333" stroke="#000" strokeWidth="1.4" />
    </svg>
  );
}

function Wreath() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="xmas-wreath h-8 w-8 shrink-0">
      <circle cx="24" cy="26" r="14" fill="none" stroke="#1F8A3B" strokeWidth="8" />
      <circle cx="24" cy="26" r="14" fill="none" stroke="#000" strokeWidth="2" />
      <circle cx="14" cy="20" r="2.2" fill="#FF3333" stroke="#000" strokeWidth="1" />
      <circle cx="34" cy="22" r="2.2" fill="#FFD400" stroke="#000" strokeWidth="1" />
      <circle cx="30" cy="34" r="2.2" fill="#FF3333" stroke="#000" strokeWidth="1" />
      <path d="M18 10 h12 l-2 8 h-8 z" fill="#FF3333" stroke="#000" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="24" cy="10" r="3" fill="#FFD400" stroke="#000" strokeWidth="1.5" />
    </svg>
  );
}
