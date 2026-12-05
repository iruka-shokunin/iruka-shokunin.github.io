import { useState } from "react";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";
import { Mascot } from "./Mascot.tsx";

const TOOLS = [
  {
    id: "manus",
    name: "Manus",
    href: "https://manus.im/invitation/CDJYZDKILFGJSTV?utm_source=invitation&utm_campaign=system_share&utm_medium=social",
    cta: "invite",
    code: "",
    note: "",
  },
  {
    id: "muse",
    name: "",
    href: "https://muse.ai/join",
    cta: "join",
    code: "WM9CP1",
    note: "muse",
  },
  {
    id: "cue",
    name: "Cue",
    href: "https://cue.im/",
    cta: "join",
    code: "WN25Y",
    note: "cue",
  },
] as const;

const TILT = ["-rotate-1", "rotate-1", "-rotate-2"] as const;

export function AiTools() {
  const { t } = useLang();

  return (
    <section id="ai" data-section="ai" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="relative pr-20 sm:pr-28">
          <Mascot
            mood="note"
            label={t.mascot}
            className="pointer-events-none absolute top-0 right-0 h-16 w-16 rounded-2xl border-4 border-black bg-yellow object-cover shadow-[4px_4px_0_#000] sm:h-24 sm:w-24"
          />
          <p className="font-grotesk text-5xl leading-none font-bold text-magenta sm:text-6xl">{t.aiKicker}</p>
          <h2 className="mt-1 font-display text-4xl leading-none sm:text-6xl">
            <span className="pop-ink">{t.aiTitle}</span>
          </h2>
        </div>
        <p className="mt-5 max-w-2xl text-base leading-relaxed font-bold sm:text-lg">{t.aiLead}</p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => {
            const name = tool.id === "muse" ? t.aiMuseName : tool.name;
            const note = tool.note === "muse" ? t.aiMuseNote : tool.note === "cue" ? t.aiCueNote : "";
            return (
              <li key={tool.id} className="min-w-0">
                <article
                  className={cn(
                    "flex h-full min-w-0 flex-col rounded-3xl border-4 border-black bg-white p-4 text-black shadow-[8px_8px_0_#000]",
                    TILT[index],
                  )}
                >
                  <p className="font-latin text-2xl text-magenta">AI</p>
                  <h3 className="mt-1 text-2xl font-black leading-snug">{name}</h3>
                  {note ? <p className="mt-3 flex-1 text-sm leading-relaxed">{note}</p> : <div className="flex-1" />}
                  {tool.code ? (
                    <p className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-cream px-3 text-sm font-black">
                        {t.aiCode}
                        {tool.code}
                      </span>
                      <CopyCode code={tool.code} label={t.aiCopy} copiedLabel={t.aiCopied} />
                    </p>
                  ) : null}
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border-4 border-black bg-yellow px-3 text-center text-sm font-black shadow-[4px_4px_0_#000]"
                  >
                    {tool.cta === "invite" ? t.aiInvite : t.aiJoin}
                  </a>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function CopyCode({ code, label, copiedLabel }: { code: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      data-testid={`copy-${code}`}
      aria-label={copied ? copiedLabel : `${label} ${code}`}
      onClick={() => {
        void copyText(code).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-white px-3 text-xs font-black shadow-[3px_3px_0_#000]"
    >
      {copied ? copiedLabel : label}
    </button>
  );
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    /* Some browsers block the clipboard API until a fallback runs. */
  }
  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
}
