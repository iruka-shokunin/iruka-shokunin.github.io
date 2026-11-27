import { useLang } from "../lang.tsx";

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t-[3px] border-ink bg-ink px-4 py-8 text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-2xl text-yellow">{t.brand}</p>
          <p className="mt-2 max-w-md text-sm">{t.footerPrivacy}</p>
        </div>
        <div className="text-sm font-black">
          <a
            href="https://x.com/iruka_shokunin"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-yellow underline-offset-4"
          >
            X @iruka_shokunin
          </a>
          <p className="mt-2 text-cream/70">© {t.footerRights}</p>
        </div>
      </div>
    </footer>
  );
}
