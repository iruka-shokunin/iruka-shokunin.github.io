import { type Lang } from "../i18n.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";

const LINKS = [
  ["works", "#works"],
  ["about", "#about"],
  ["stickers", "#stickers"],
  ["shops", "#shops"],
  ["contact", "#contact"],
] as const;

export function Header() {
  const { lang, setLang, t } = useLang();

  return (
    <header className="sticky top-0 z-40 border-b-4 border-black bg-paper/95 backdrop-blur-sm">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:border-4 focus:border-black focus:bg-yellow focus:px-3 focus:py-2 focus:text-ink"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-4">
        <a href="#top" className="font-display text-2xl leading-none text-ink sm:text-3xl">
          <span className="pop-yellow">{t.brand}</span>
        </a>
        <nav className="flex flex-1 flex-wrap gap-x-3 gap-y-1" aria-label={t.brand}>
          {LINKS.map(([key, href]) => (
            <a key={key} href={href} className="text-sm font-black hover:text-magenta">
              {t.nav[key]}
            </a>
          ))}
        </nav>
        <div className="flex overflow-hidden rounded-full border-4 border-black" role="group" aria-label={t.langLabel}>
          {(["ja", "en"] as const).map((code) => (
            <LangButton key={code} code={code} current={lang} onSelect={setLang} />
          ))}
        </div>
        <a
          href="#contact"
          className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black shadow-[4px_4px_0_#000]"
        >
          {t.nav.contact} →
        </a>
      </div>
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
  const label = code === "ja" ? "日本語" : "EN";
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(code)}
      className={cn("min-h-9 px-3 text-xs font-black", active ? "bg-yellow text-ink" : "bg-paper text-ink")}
    >
      {label}
    </button>
  );
}
