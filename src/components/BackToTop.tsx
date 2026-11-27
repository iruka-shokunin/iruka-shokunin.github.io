import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "../lang.tsx";
import { usePrefersReducedMotion } from "../lib/motion.ts";
import { cn } from "../lib/utils.ts";

export function BackToTop() {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={t.backToTop}
      onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}
      className={cn(
        "fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full border-4 border-black bg-yellow text-ink shadow-[6px_6px_0_#000] transition-opacity",
        show ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <ArrowUp aria-hidden="true" />
    </button>
  );
}
