import { useId } from "react";
import { cn } from "../lib/utils.ts";

type Mood = "wave" | "point" | "note" | "tile";

export function Mascot({
  className,
  mood = "wave",
  label,
}: {
  className?: string;
  mood?: Mood;
  label?: string;
}) {
  const filterId = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 280 300"
      className={cn("h-48 w-auto", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <filter id={filterId} x="-18%" y="-18%" width="136%" height="136%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="expand" />
          <feFlood floodColor="#fffaf3" result="paper" />
          <feComposite in="paper" in2="expand" operator="in" result="outline" />
          <feMerge>
            <feMergeNode in="outline" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`} stroke="#16130f" strokeLinejoin="round">
        <ellipse cx="150" cy="286" rx="46" ry="6" fill="#16130f" stroke="none" opacity="0.18" />
        <path
          d="M78 214c-34-28-48 18-8 28-22 22 18 36 36 8"
          fill="#3ec8e8"
          strokeWidth="6"
        />
        <ellipse cx="148" cy="214" rx="52" ry="42" fill="#3ec8e8" strokeWidth="6" />
        <ellipse cx="156" cy="226" rx="28" ry="22" fill="#fffaf3" strokeWidth="4" />
        <path d="M118 186h58l-8 34H126z" fill="#ff6a1a" strokeWidth="5" />
        <path d="M124 200h46" stroke="#ffe14a" strokeWidth="7" fill="none" />
        <ellipse cx="162" cy="128" rx="56" ry="50" fill="#3ec8e8" strokeWidth="6" />
        <ellipse cx="214" cy="146" rx="34" ry="18" fill="#8eebf6" strokeWidth="6" />
        <path
          d="M192 150c14 12 36 10 48-2"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="150" cy="118" r="10" fill="#fffaf3" strokeWidth="4" />
        <circle cx="153" cy="120" r="4.5" fill="#16130f" stroke="none" />
        <circle cx="186" cy="122" r="8" fill="#fffaf3" strokeWidth="4" />
        <circle cx="188" cy="124" r="3.5" fill="#16130f" stroke="none" />
        <ellipse cx="138" cy="140" rx="7" ry="4" fill="#ff2d78" stroke="none" opacity="0.5" />
        <ellipse cx="148" cy="78" rx="58" ry="38" fill="#ffe14a" strokeWidth="6" />
        <path d="M82 96c28 30 118 32 150-6" fill="none" strokeWidth="12" strokeLinecap="round" />
        <path d="M90 94c24 22 104 24 132-8" fill="none" stroke="#ffe14a" strokeWidth="6" />
        <circle cx="146" cy="70" r="13" fill="#fffaf3" strokeWidth="4" />
        <path
          d="M146 60v20M136 70h20"
          stroke="#1f9d55"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {mood === "point" ? (
          <path d="M196 168c34-6 48 16 22 28-18 6-32-2-40-12" fill="#3ec8e8" strokeWidth="6" />
        ) : (
          <path d="M200 112c32-28 58 2 30 24-16 8-32 2-42-8" fill="#3ec8e8" strokeWidth="6" />
        )}
        <path d="M108 188c-26 10-28 34-4 34 12-12 16-22 18-32" fill="#3ec8e8" strokeWidth="6" />
        {mood === "note" ? (
          <g>
            <circle cx="78" cy="168" r="9" fill="#16130f" stroke="none" />
            <circle cx="102" cy="160" r="9" fill="#16130f" stroke="none" />
            <path d="M87 168V132h24v28" fill="none" strokeWidth="5" />
          </g>
        ) : null}
        {mood === "tile" ? (
          <g>
            <rect x="46" y="156" width="40" height="50" rx="4" fill="#fffaf3" strokeWidth="5" />
            <path d="M58 178h16M66 168v22" stroke="#ff2d78" strokeWidth="4" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
