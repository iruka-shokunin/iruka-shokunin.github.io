/**
 * LINEスタンプ。
 *
 * 公開ページの商品IDは、制作者画面のIDと別です。
 * 2026-11-27 に store.line.me を確認した結果:
 *
 *   あいさつ編  指定ID 49345459 は 404。公開は 38206779（HTTP 200）
 *   博多弁編    指定ID 49347016 は 404。公開は 38209491（HTTP 200）
 *   東北弁編    指定ID 49349546 は 404。公開は 38211631（HTTP 200）
 *   名古屋弁編  指定ID 49348722 は 404。制作者ページにも未掲載。リンクは出さない。
 *   Telecom Construction Dolphin        35991649（HTTP 200、プレビュー16枚）
 *   Telecom Construction Dolphin SC Edition  35991663（HTTP 200、プレビュー24枚）
 *
 * 制作者ページ（HTTP 200）:
 *   https://store.line.me/stickershop/author/6546799/ja
 *   表示名 Safety firstTCD
 *
 * 名古屋弁を公開するときは、実在する公開URLへ storeUrl を替え、
 * status を "sale"、verifiedLive を true にする。
 * 指定IDのURLのまま verifiedLive だけ true にしないこと（404のまま）。
 */

export const LINE_AUTHOR_URL = "https://store.line.me/stickershop/author/6546799/ja";
export const LINE_AUTHOR_NAME = "Safety firstTCD";

export type StickerSet = {
  id: string;
  image: string;
  imageAlt: string;
  titleJa: string;
  titleEn: string;
  summaryJa: string;
  summaryEn: string;
  detailJa: string;
  detailEn: string;
  storeUrl: string;
  status: "sale" | "review";
  verifiedLive: boolean;
  stickerCount: number | null;
  creator: string;
};

export const stickerSets: StickerSet[] = [
  {
    id: "hello",
    image: "/stamps/hello.png",
    imageAlt: "ご安全に！",
    titleJa: "通信工事イルカ あいさつ編",
    titleEn: "Telecom Dolphin: Greetings",
    summaryJa:
      "ヘルメット姿の通信工事イルカが、毎日のあいさつや現場の報告、季節のお祝いまで伝えます。",
    summaryEn:
      "A hard-hat dolphin for everyday greetings, site reports, and seasonal notes.",
    detailJa:
      "LINE STOREの紹介文どおり、毎日のあいさつ、現場の報告、季節のお祝いが入っています。公開ページのプレビューは32枚です。",
    detailEn:
      "The store text covers everyday greetings, site reports, and seasonal notes. The public preview shows 32 stickers.",
    storeUrl: "https://store.line.me/stickershop/product/38206779/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 32,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "hakata",
    image: "/stamps/hakata.png",
    imageAlt: "よかよー！",
    titleJa: "通信工事イルカ 博多弁編",
    titleEn: "Telecom Dolphin: Hakata dialect",
    summaryJa: "ヘルメット姿の通信工事イルカが、福岡・博多弁で日常会話をします。",
    summaryEn: "The hard-hat dolphin talks everyday Hakata dialect.",
    detailJa:
      "LINE STOREの紹介文は「福岡・博多弁で日常会話」。公開ページのプレビューは16枚です。",
    detailEn:
      "The store describes everyday conversation in Hakata dialect. The public preview shows 16 stickers.",
    storeUrl: "https://store.line.me/stickershop/product/38209491/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 16,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "tohoku",
    image: "/stamps/tohoku.png",
    imageAlt: "んだ！",
    titleJa: "通信工事イルカ 東北弁編",
    titleEn: "Telecom Dolphin: Tohoku dialect",
    summaryJa: "ヘルメット姿の通信工事イルカが、東北弁で日常会話をします。",
    summaryEn: "The hard-hat dolphin talks everyday Tohoku dialect.",
    detailJa:
      "LINE STOREの紹介文は「東北弁で日常会話」。公開ページのプレビューは16枚です。",
    detailEn:
      "The store describes everyday conversation in Tohoku dialect. The public preview shows 16 stickers.",
    storeUrl: "https://store.line.me/stickershop/product/38211631/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 16,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "nagoya",
    image: "/stamps/nagoya.png",
    imageAlt: "ええがね！",
    titleJa: "通信工事イルカ 名古屋弁編",
    titleEn: "Telecom Dolphin: Nagoya dialect",
    summaryJa: "審査中・近日公開。ストアのリンクは、公開されてから付けます。",
    summaryEn: "In review. The store link will be added once the set is public.",
    detailJa:
      "名古屋弁編は審査中です。公開ページができるまで、クリックできるリンクは置いていません。",
    detailEn:
      "The Nagoya-dialect set is still in review. There is no clickable store link until a public page exists.",
    storeUrl: "https://store.line.me/stickershop/product/49348722/ja",
    status: "review",
    verifiedLive: false,
    stickerCount: null,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "dolphin",
    image: "/stamps/dolphin-ryokai.png",
    imageAlt: "了解です！",
    titleJa: "Telecom Construction Dolphin",
    titleEn: "Telecom Construction Dolphin",
    summaryJa:
      "通信工事のイルカが、安全を声に出す16枚。ストアの英語紹介は、安全意識を上げるスタンプ、です。",
    summaryEn:
      "Sixteen stickers. The store’s English line: a dolphin doing communication work boosts its safety awareness.",
    detailJa:
      "2026年8月から販売されている、先のセットです。公開ページの題は Telecom Construction Dolphin。プレビューは16枚で、「了解です！」のような現場の返事が入っています。",
    detailEn:
      "An earlier set, on sale since August 2026. The public title is Telecom Construction Dolphin, with 16 preview stickers, including site replies such as 「了解です！」.",
    storeUrl: "https://store.line.me/stickershop/product/35991649/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 16,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "sc",
    image: "/stamps/sc-yoshi.png",
    imageAlt: "指差呼称ヨシ！",
    titleJa: "Telecom Construction Dolphin SC Edition",
    titleEn: "Telecom Construction Dolphin SC Edition",
    summaryJa:
      "安全確認の「ヨシ！」シリーズ。24枚。指差し確認の言葉が中心です。",
    summaryEn:
      "The safety-check “Yoshi!” series. 24 stickers built around point-and-call phrases.",
    detailJa:
      "公開ページの題は Telecom Construction Dolphin SC Edition。プレビューは24枚です。入っている言葉の例は「無線確認ヨシ！」「フルハーネスヨシ！」「カラーコーン設置ヨシ！」。",
    detailEn:
      "Public title: Telecom Construction Dolphin SC Edition. The preview has 24 stickers, including 「無線確認ヨシ！」, 「フルハーネスヨシ！」, and 「カラーコーン設置ヨシ！」.",
    storeUrl: "https://store.line.me/stickershop/product/35991663/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 24,
    creator: LINE_AUTHOR_NAME,
  },
];

export function liveStoreUrl(set: StickerSet) {
  if (set.status !== "sale" || !set.verifiedLive) return null;
  try {
    const url = new URL(set.storeUrl);
    if (url.protocol !== "https:" || url.hostname !== "store.line.me") return null;
    return url.toString();
  } catch {
    return null;
  }
}
