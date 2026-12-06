import { useLang } from "../lang.tsx";
import { useSecretTap } from "./ViewCounter.tsx";

const LINKS = [
  { href: "https://x.com/iruka_shokunin", label: "X" },
  { href: "https://note.com/irukashokunin", label: "note" },
  { href: "https://irukashokunin.substack.com", label: "Substack" },
  { href: "https://www.youtube.com/@IrukaJazzLounge", label: "YouTube" },
  { href: "https://iruka-shokunin.github.io/iruka-shanghai/", label: "牌つなぎ" },
  { href: "https://iruka-shokunin.github.io/iruka-blast/", label: "ブラスト" },
];

export function Footer() {
  const { t } = useLang();
  const onSecretTap = useSecretTap();
  return (
    <footer className="border-t-4 border-black bg-black px-4 py-8 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <p className="font-display text-3xl text-yellow">{t.brand}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-black">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-yellow decoration-2 underline-offset-4"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="max-w-md text-sm text-white/80">{t.footerPrivacy}</p>
        <p className="max-w-xl text-sm leading-relaxed text-white/80">
          {t.analyticsBefore}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-yellow decoration-2 underline-offset-4"
          >
            {t.analyticsLink}
          </a>
          {t.analyticsAfter}
        </p>
        <button
          type="button"
          data-testid="view-stats-trigger"
          onClick={onSecretTap}
          className="w-fit touch-manipulation border-0 bg-transparent p-0 text-left font-sans text-sm font-black text-yellow"
        >
          © {t.footerRights}
        </button>
      </div>
    </footer>
  );
}
