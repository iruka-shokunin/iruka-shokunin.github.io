import { useEffect, useState, type FormEvent } from "react";
import { shopPhotos, shops, shopsByRegion, type Shop, type ShopPhoto } from "../data/shops.ts";
import { useLang } from "../lang.tsx";
import { answerMatches, hintsAfterWrong, QUIZ_STORAGE_KEY, revealNextHint, YOUTUBE_CHANNEL } from "../lib/aikotoba.ts";
import { cn } from "../lib/utils.ts";

const TILT = ["-rotate-1", "rotate-1", "-rotate-2", "rotate-2"] as const;
const CONFETTI = ["bg-yellow", "bg-magenta", "bg-cyan", "bg-black", "bg-white"] as const;

export function Shops({ items = shops, unlocked: unlockedProp }: { items?: Shop[]; unlocked?: boolean }) {
  const { t } = useLang();
  const posted = shopsByRegion(items.filter((shop) => shop.xUrl));
  const hidden = shopsByRegion(items.filter((shop) => !shop.xUrl));
  const [unlocked, setUnlocked] = useState(unlockedProp ?? false);
  const [justSolved, setJustSolved] = useState(false);

  useEffect(() => {
    if (unlockedProp) return;
    try {
      if (localStorage.getItem(QUIZ_STORAGE_KEY) === "1") setUnlocked(true);
    } catch {
      /* Private mode can block storage. The quiz still works for this visit. */
    }
  }, [unlockedProp]);

  const solve = () => {
    setUnlocked(true);
    setJustSolved(true);
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, "1");
    } catch {
      /* The cards stay open for this visit even if storage is blocked. */
    }
  };

  return (
    <section id="shops" data-section="shops" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl leading-tight sm:text-6xl">
          <span className="pop-ink">{t.shopsTitle}</span>
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed font-bold sm:text-lg">{t.shopsLead}</p>
        <ShopGroups groups={posted} />
        <PasswordQuiz solved={unlocked} celebrate={justSolved} onSolve={solve} />
        {hidden.length > 0 ? (
          <div className="mt-10" data-secret={unlocked ? "open" : "locked"}>
            <h3 className="font-display text-3xl leading-tight sm:text-4xl">{t.quizSecretTitle}</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed font-bold">{t.quizSecretLead}</p>
            {unlocked ? (
              <ShopGroups groups={hidden} reveal />
            ) : (
              <div className="mt-6 grid gap-10">
                {hidden.map((group) => (
                  <div key={group.region}>
                    <h4 className="inline-block -rotate-1 rounded-full border-4 border-black bg-cyan px-3 py-1 text-sm font-black text-white shadow-[4px_4px_0_#000]">
                      {group.region}
                    </h4>
                    <ul className="mt-5 grid gap-6 sm:grid-cols-2">
                      {group.shops.map((shop, index) => (
                        <li key={`${group.region}-${shop.genre}-${index}`}>
                          <LockedCard region={group.region} genre={shop.genre} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
        <p className="mt-10 max-w-2xl text-sm leading-relaxed font-bold">{t.shopsNote}</p>
      </div>
    </section>
  );
}

function ShopGroups({
  groups,
  reveal = false,
}: {
  groups: ReturnType<typeof shopsByRegion>;
  reveal?: boolean;
}) {
  return (
    <div className="mt-10 grid gap-12">
      {groups.map((group) => (
        <div key={group.region}>
          <h3 className="inline-block -rotate-1 rounded-full border-4 border-black bg-cyan px-3 py-1 text-sm font-black text-white shadow-[4px_4px_0_#000]">
            {group.region}
          </h3>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2">
            {group.shops.map((shop, index) => (
              <li key={shop.name} className={reveal ? "quiz-reveal" : undefined} style={reveal ? { animationDelay: `${index * 70}ms` } : undefined}>
                <ShopCard shop={shop} tilt={TILT[index % TILT.length] ?? "-rotate-1"} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function LockedCard({ region, genre }: { region: string; genre: string }) {
  return (
    <article className="relative flex h-full min-h-40 flex-col justify-between overflow-hidden rounded-3xl border-4 border-black bg-white p-4 shadow-[8px_8px_0_#000]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 border-b-4 border-black bg-[repeating-linear-gradient(135deg,#eee_0_8px,#fff_8px_16px)] blur-[1px]" />
      <span aria-hidden="true" className="absolute -top-3 right-4 grid h-14 w-14 rotate-6 place-items-center rounded-full border-4 border-black bg-yellow shadow-[4px_4px_0_#000]">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="black" strokeWidth="2.4">
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <p className="relative text-xs font-black">{region}</p>
      <p className="relative mt-8 text-lg font-black">{genre}</p>
    </article>
  );
}

function PasswordQuiz({
  solved,
  celebrate,
  onSolve,
}: {
  solved: boolean;
  celebrate: boolean;
  onSolve: () => void;
}) {
  const { t, lang } = useLang();
  const hints = t.quizHints;
  const [shown, setShown] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const [message, setMessage] = useState<"correct" | "wrong" | null>(solved ? "correct" : null);
  const [pending, setPending] = useState(false);

  const showHint = () => setShown((count) => revealNextHint(count, hints.length));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (solved || pending) return;
    const value = String(new FormData(event.currentTarget).get("phrase") ?? "");
    setPending(true);
    void answerMatches(value).then((ok) => {
      setPending(false);
      if (ok) {
        setMessage("correct");
        onSolve();
        return;
      }
      const nextWrongs = wrongs + 1;
      setMessage("wrong");
      setWrongs(nextWrongs);
      setShown((visible) => hintsAfterWrong(visible, nextWrongs, hints.length));
    });
  };

  return (
    <div className="relative mt-12 rounded-3xl border-4 border-black bg-yellow p-4 shadow-[8px_8px_0_#000] sm:p-6">
      {celebrate ? <Confetti /> : null}
      <h3 className="font-display text-3xl leading-tight">{t.quizTitle}</h3>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed font-bold sm:text-base">{t.quizQuestion}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={YOUTUBE_CHANNEL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-black px-3 text-sm font-black text-yellow shadow-[4px_4px_0_#ff3333]"
        >
          {t.quizYoutube}
        </a>
        <button
          type="button"
          onClick={showHint}
          disabled={shown >= hints.length}
          className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-white px-3 text-sm font-black shadow-[4px_4px_0_#000] disabled:opacity-50"
        >
          {t.quizHintButton}
        </button>
      </div>
      {shown > 0 ? (
        <ol className="mt-4 grid gap-2">
          {hints.slice(0, shown).map((hint, index) => (
            <li key={hint} className="rounded-2xl border-4 border-black bg-white px-3 py-2 text-sm font-bold">
              {lang === "en" ? `Hint ${index + 1}` : `ヒント${index + 1}`}「{hint}」
            </li>
          ))}
        </ol>
      ) : null}
      {solved ? (
        <p className="mt-4 text-base font-black" role="status">{t.quizCorrect}</p>
      ) : (
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="shop-quiz-phrase">{t.quizInput}</label>
          <input
            id="shop-quiz-phrase"
            name="phrase"
            autoComplete="off"
            className="min-h-11 min-w-0 flex-1 rounded-full border-4 border-black bg-white px-4 text-sm font-bold"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-magenta px-4 text-sm font-black text-white shadow-[4px_4px_0_#000]"
          >
            {t.quizAnswer}
          </button>
        </form>
      )}
      {message === "wrong" && !solved ? <p className="mt-3 text-sm font-black" role="status">{t.quizWrong}</p> : null}
    </div>
  );
}

function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-3">
      {CONFETTI.map((color, index) => (
        <span
          key={color}
          className={cn("quiz-confetti mt-2 h-3 w-3 border-2 border-black", color)}
          style={{ animationDelay: `${index * 40}ms` }}
        />
      ))}
    </div>
  );
}

function ShopPhotos({ photos }: { photos: ShopPhoto[] }) {
  if (photos.length === 0) return null;
  const frame = "relative overflow-hidden rounded-t-[1.15rem] border-b-4 border-black bg-yellow";
  if (photos.length === 1) {
    const photo = photos[0]!;
    return (
      <div className={frame}>
        <img
          src={photo.src}
          alt={photo.alt}
          width={720}
          height={720}
          loading="lazy"
          decoding="async"
          className="aspect-square w-full object-cover"
        />
        <span aria-hidden="true" className="absolute -top-1 left-6 h-5 w-14 -rotate-6 bg-yellow/90" />
      </div>
    );
  }
  if (photos.length === 2) {
    return (
      <div className={cn(frame, "grid grid-cols-2")}>
        {photos.map((photo, index) => (
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
            className={cn("aspect-square w-full object-cover", index === 0 && "border-r-4 border-black")}
          />
        ))}
      </div>
    );
  }
  return (
    <div className={cn(frame, "flex snap-x snap-mandatory overflow-x-auto")}>
      {photos.map((photo) => (
        <img
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          width={720}
          height={720}
          loading="lazy"
          decoding="async"
          className="aspect-square w-1/2 shrink-0 snap-start border-r-4 border-black object-cover last:border-r-0"
        />
      ))}
    </div>
  );
}

function ShopCard({ shop, tilt }: { shop: Shop; tilt: string }) {
  const { t } = useLang();
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-3xl border-4 border-black bg-white shadow-[8px_8px_0_#000]",
        tilt,
      )}
    >
      <ShopPhotos photos={shopPhotos(shop)} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="text-xs font-black">{shop.prefecture}・{shop.area}</p>
          <span className="rounded-full border-[3px] border-black bg-magenta px-2 py-0.5 text-xs font-black text-white">
            {shop.genre}
          </span>
        </div>
        <h3 className="mt-2 text-xl leading-snug font-black">{shop.name}</h3>
        {shop.comment ? (
          <p className="mt-3 flex-1 text-sm leading-relaxed">{shop.comment}</p>
        ) : (
          <p className="mt-3 flex-1 text-xs text-black/50">{t.shopsPending}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={shop.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-yellow px-3 text-sm font-black shadow-[4px_4px_0_#000]"
          >
            {t.shopsMap}
          </a>
          {shop.xUrl ? (
            <a
              href={shop.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-black px-3 text-sm font-black text-yellow shadow-[4px_4px_0_#ff3333]"
            >
              {t.shopsPost}
            </a>
          ) : null}
          {shop.officialUrl ? (
            <a
              href={shop.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full border-4 border-black bg-white px-3 text-sm font-black shadow-[4px_4px_0_#000]"
            >
              {t.shopsOfficial}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
