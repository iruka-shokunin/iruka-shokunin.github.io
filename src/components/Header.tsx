import { useEffect, useId, useRef, useState } from "react";
import { type Lang } from "../i18n.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";

const LINKS = [
  ["works", "#works"],
  ["about", "#about"],
  ["stickers", "#stickers"],
  ["shops", "#shops"],
  ["ai", "#ai"],
  ["contact", "#contact"],
] as const;

export function Header() {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={rootRef} className="sticky top-0 z-40 max-w-full border-b-4 border-black bg-paper/95 backdrop-blur-sm">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:border-4 focus:border-black focus:bg-yellow focus:px-3 focus:py-2 focus:text-ink"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex h-14 max-h-16 max-w-6xl items-center gap-2 px-3 md:h-auto md:max-h-none md:flex-wrap md:gap-x-3 md:gap-y-2 md:px-4 md:py-2.5">
        <a href="#top" onClick={close} className="shrink-0 font-display text-xl leading-none whitespace-nowrap text-ink md:text-3xl">
          <span className="pop-yellow">{t.brand}</span>
        </a>
        <nav className="hidden min-w-0 flex-1 flex-wrap gap-x-3 gap-y-1 md:flex" aria-label={t.brand}>
          {LINKS.map(([key, href]) => (
            <a key={key} href={href} className="text-sm font-black whitespace-nowrap hover:text-magenta">
              {t.nav[key]}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <div className="flex overflow-hidden rounded-full border-[3px] border-black md:border-4" role="group" aria-label={t.langLabel}>
            {(["ja", "en"] as const).map((code) => (
              <LangButton key={code} code={code} current={lang} onSelect={setLang} />
            ))}
          </div>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border-4 border-black bg-white text-xl leading-none font-black md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? t.menuClose : t.menuOpen}</span>
            <span aria-hidden="true">{open ? "×" : "≡"}</span>
          </button>
        </div>
        <a
          href="#contact"
          className="hidden min-h-11 items-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black whitespace-nowrap shadow-[4px_4px_0_#000] md:inline-flex"
        >
          {t.nav.contact} →
        </a>
      </div>
      {open ? (
        <nav id={menuId} className="border-t-4 border-black bg-paper px-3 py-2 md:hidden" aria-label={t.brand}>
          {LINKS.map(([key, href]) =>
            key === "contact" ? (
              <a
                key={key}
                href={href}
                onClick={close}
                className="mt-1 inline-flex min-h-11 items-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black whitespace-nowrap shadow-[4px_4px_0_#000]"
              >
                {t.nav.contact} →
              </a>
            ) : (
              <a
                key={key}
                href={href}
                onClick={close}
                className="block py-3 text-base font-black whitespace-nowrap hover:text-magenta"
              >
                {t.nav[key]}
              </a>
            ),
          )}
        </nav>
      ) : null}
    </header>
  );
}

function LangButton({
  code,
  current,
  onSelect,
}: {
  code: Lang;
  current: Lang;
  onSelect: (lang: Lang) => void;
}) {
  const active = code === current;
  const full = code === "ja" ? "日本語" : "EN";
  const short = code === "ja" ? "JA" : "EN";
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(code)}
      className={cn(
        "min-h-8 px-2 text-xs font-black whitespace-nowrap md:min-h-9 md:px-3",
        active ? "bg-yellow text-ink" : "bg-paper text-ink",
      )}
    >
      <span className="md:hidden">{short}</span>
      <span className="hidden md:inline">{full}</span>
    </button>
  );
}
