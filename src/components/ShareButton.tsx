import { useEffect, useId, useRef, useState } from "react";
import { useLang } from "../lang.tsx";

export const SHARE_URL = "https://iruka-shokunin.github.io/";
export const SHARE_TITLE = "イルカ職人";
export const SHARE_TEXT = "通信工事22年以上。ヘルメットのイルカのスタンプ、パズル、ジャズ、文章。";

export function shareTargets() {
  const text = `${SHARE_TITLE}\n${SHARE_TEXT}\n${SHARE_URL}`;
  return {
    x: `https://x.com/intent/post?text=${encodeURIComponent(text)}`,
    line: `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(SHARE_URL)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SHARE_URL)}`,
  };
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(SHARE_URL);
    return;
  } catch {
    /* Some browsers block the clipboard API until a fallback runs. */
  }
  const input = document.createElement("textarea");
  input.value = SHARE_URL;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
}

export function ShareButton() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const targets = shareTargets();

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

  const onShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL });
        setOpen(false);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    setCopied(false);
    setOpen((value) => !value);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        data-testid="share-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => void onShare()}
        className="inline-flex min-h-12 items-center justify-center rounded-full border-4 border-black bg-white px-5 py-3 text-base font-black whitespace-nowrap text-ink shadow-[6px_6px_0_#000]"
      >
        {t.share}
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          data-testid="share-menu"
          className="absolute left-0 z-30 mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-3xl border-4 border-black bg-white p-3 text-black shadow-[6px_6px_0_#000]"
        >
          <ul className="grid gap-2">
            <li>
              <a role="menuitem" href={targets.x} target="_blank" rel="noopener noreferrer" className={itemClass}>
                {t.shareX}
              </a>
            </li>
            <li>
              <a role="menuitem" href={targets.line} target="_blank" rel="noopener noreferrer" className={itemClass}>
                {t.shareLine}
              </a>
            </li>
            <li>
              <a role="menuitem" href={targets.facebook} target="_blank" rel="noopener noreferrer" className={itemClass}>
                {t.shareFacebook}
              </a>
            </li>
            <li>
              <button type="button" role="menuitem" data-testid="share-copy" onClick={() => void copyLink().then(() => setCopied(true))} className={itemClass}>
                {copied ? t.shareCopied : t.shareCopy}
              </button>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}

const itemClass =
  "flex min-h-11 w-full items-center justify-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black whitespace-nowrap shadow-[3px_3px_0_#000]";
