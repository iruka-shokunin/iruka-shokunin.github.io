import { type Lang } from "../i18n.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";

const LINKS = [
  ["works", "#works"],
  ["about", "#about"],
  ["contact", "#contact"],
] as const;

export function Header() {
  const { lang, setLang, t } = useLang();

  return (
    <div className="sticky top-0 z-30">
      <div className="caution h-2" aria-hidden="true" />
      <header className="border-b-[3px] border-ink bg-ink text-cream">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-yellow focus:px-3 focus:py-2 focus:text-ink"
        >
          {t.skip}
        </a>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <a href="#top" className="font-display text-xl text-yellow sm:text-2xl">
            {t.brand}
          </a>
          <nav className="flex flex-1 flex-wrap gap-x-4 gap-y-1" aria-label={t.brand}>
            {LINKS.map(([key, href]) => (
              <a key={key} href={href} className="text-sm font-black hover:text-yellow">
                {t.nav[key]}
              </a>
            ))}
          </nav>
          <div className="flex border-[3px] border-cream" role="group" aria-label={t.langLabel}>
            {(["ja", "en"] as const).map((code) => (
              <LangButton key={code} code={code} current={lang} onSelect={setLang} />
            ))}
          </div>
        </div>
      </header>
    </div>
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
      className={cn(
        "min-h-9 px-3 text-xs font-black",
        active ? "bg-yellow text-ink" : "bg-ink text-cream",
      )}
    >
      {label}
    </button>
  );
}
