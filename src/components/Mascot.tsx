import { cn } from "../lib/utils.ts";

const CROP = {
  wave: "50% 40%",
  point: "68% 30%",
  note: "36% 16%",
  tile: "28% 64%",
} as const;

type Mood = keyof typeof CROP;

export function Mascot({
  className,
  mood = "wave",
  label,
  lazy = true,
}: {
  className?: string;
  mood?: Mood;
  label?: string;
  lazy?: boolean;
}) {
  return (
    <img
      src="/iruka-hero.webp"
      alt={label ?? ""}
      width={800}
      height={800}
      decoding="async"
      loading={lazy ? "lazy" : "eager"}
      aria-hidden={label ? undefined : true}
      className={cn("object-cover", className)}
      style={{ objectPosition: CROP[mood] }}
    />
  );
}
