import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  fetchStats,
  isSkipCount,
  noteSecretTap,
  recordVisit,
  setSkipCount,
  type ViewStats,
} from "../lib/views.ts";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog.tsx";

const SecretTapContext = createContext<(() => void) | null>(null);

export const ANALYTICS_LINKS = [
  {
    label: "いま見ている人",
    href: "https://analytics.google.com/analytics/web/#/a418772321p567505110/realtime/overview",
  },
  {
    label: "どこの地域から",
    href: "https://analytics.google.com/analytics/web/#/a418772321p567505110/reports/explorer?ruid=user-demographics-detail,user,demographics&collectionId=user&r=user-demographics-detail",
  },
  {
    label: "どこから来たか",
    href: "https://analytics.google.com/analytics/web/#/a418772321p567505110/reports/explorer?ruid=lifecycle-traffic-acquisition-v2,business-objectives,generate-leads&collectionId=business-objectives&r=lifecycle-traffic-acquisition-v2",
  },
  {
    label: "まとめ",
    href: "https://analytics.google.com/analytics/web/#/a418772321p567505110/reports/intelligenthome",
  },
] as const;

export function useSecretTap() {
  return useContext(SecretTapContext) ?? (() => {});
}

type PanelState =
  | { kind: "loading" }
  | { kind: "ready"; stats: ViewStats }
  | { kind: "error" };

export function ViewCounter({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const taps = useRef<number[]>([]);
  const [panel, setPanel] = useState<PanelState>({ kind: "loading" });
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    recordVisit();
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancel = false;
    setPanel({ kind: "loading" });
    try {
      setSkip(isSkipCount(localStorage));
    } catch {
      setSkip(false);
    }
    fetchStats()
      .then((stats) => {
        if (!cancel) setPanel({ kind: "ready", stats });
      })
      .catch(() => {
        if (!cancel) setPanel({ kind: "error" });
      });
    return () => {
      cancel = true;
    };
  }, [open]);

  const onSecretTap = () => {
    const next = noteSecretTap(taps.current, Date.now());
    taps.current = next.times;
    if (next.opened) setOpen(true);
  };

  return (
    <SecretTapContext.Provider value={onSecretTap}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel="閉じる" className="max-w-md bg-white">
          <DialogTitle>閲覧数</DialogTitle>
          <DialogDescription className="sr-only">この端末だけの確認です。</DialogDescription>
          {panel.kind === "loading" ? <p className="mt-4 font-black">読み込んでいます…</p> : null}
          {panel.kind === "error" ? (
            <p
              role="alert"
              data-testid="view-stats-error"
              className="mt-4 rounded-2xl border-4 border-black bg-yellow p-3 font-black shadow-[4px_4px_0_#000]"
            >
              いま読み込めませんでした
            </p>
          ) : null}
          {panel.kind === "ready" ? (
            <div data-testid="view-stats-figures">
              <dl className="mt-4 grid grid-cols-3 gap-2">
                <Stat label="今日" value={panel.stats.today} />
                <Stat label="今月" value={panel.stats.month} />
                <Stat label="合計" value={panel.stats.total} />
              </dl>
              <p className="mt-3 rounded-2xl border-4 border-black bg-cyan px-3 py-2 font-black text-white shadow-[4px_4px_0_#000]">
                訪問者数（はじめての端末）
                <span className="mt-1 block font-display text-3xl leading-none text-yellow">
                  {panel.stats.visitors.toLocaleString("ja-JP")}
                </span>
              </p>
            </div>
          ) : null}
          <label className="mt-4 flex items-center gap-3 font-black">
            <input
              type="checkbox"
              className="size-5 accent-black"
              checked={skip}
              onChange={(event) => {
                const next = event.target.checked;
                try {
                  setSkipCount(next, localStorage);
                } catch {
                  /* The checkbox still reflects the attempt for this visit. */
                }
                setSkip(next);
              }}
            />
            この端末は数えない
          </label>
          <div className="mt-5">
            <p className="font-black">アクセス解析</p>
            <ul className="mt-2 grid grid-cols-2 gap-2">
              {ANALYTICS_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center justify-center rounded-2xl border-4 border-black bg-yellow px-2 text-center text-sm font-black leading-tight shadow-[4px_4px_0_#000]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </DialogContent>
      </Dialog>
    </SecretTapContext.Provider>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border-4 border-black bg-yellow p-2 text-center shadow-[4px_4px_0_#000]">
      <dt className="text-xs font-black">{label}</dt>
      <dd className="font-display text-2xl leading-none">{value.toLocaleString("ja-JP")}</dd>
    </div>
  );
}
