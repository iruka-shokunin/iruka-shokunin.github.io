import { shopPhotos, shopsByRegion, type Shop, type ShopPhoto } from "../data/shops.ts";
import { useLang } from "../lang.tsx";
import { cn } from "../lib/utils.ts";

const TILT = ["-rotate-1", "rotate-1", "-rotate-2", "rotate-2"] as const;

export function Shops({ items }: { items?: Shop[] }) {
  const { t } = useLang();
  const groups = shopsByRegion(items);

  return (
    <section id="shops" data-section="shops" className="overflow-hidden px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl leading-tight sm:text-6xl">
          <span className="pop-ink">{t.shopsTitle}</span>
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed font-bold sm:text-lg">{t.shopsLead}</p>
        <div className="mt-10 grid gap-12">
          {groups.map((group) => (
            <div key={group.region}>
              <h3 className="inline-block -rotate-1 rounded-full border-4 border-black bg-cyan px-3 py-1 text-sm font-black text-white shadow-[4px_4px_0_#000]">
                {group.region}
              </h3>
              <ul className="mt-5 grid gap-6 sm:grid-cols-2">
                {group.shops.map((shop, index) => (
                  <li key={shop.name}>
                    <ShopCard shop={shop} tilt={TILT[index % TILT.length] ?? "-rotate-1"} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-sm leading-relaxed font-bold">{t.shopsNote}</p>
      </div>
    </section>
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
