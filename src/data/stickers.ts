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
 *   Telecom Construction Dolphin        35991649（販売終了。「他の商品を見る」のみ）
 *   Telecom Construction Dolphin SC Edition  35991663（販売終了。「他の商品を見る」のみ）
 *
 * 2026-12-26 に store.line.me を再確認した結果:
 *   制作者ページの販売中は5セット:
 *     あいさつ編 38206779 / 博多弁編 38209491 / 東北弁編 38211631
 *     現場編（修正版） 38741597 / 安全確認編（修正版） 38741628
 *   旧2セット 35991649・35991663 は販売終了のため、修正版2セットに差し替えた。
 *   名古屋弁編 49348722 は 404 のまま（審査中）。
 *   年末年始編（2026-12-18 審査提出）は制作者ページに未掲載。リンクは出さない。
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
    id: "genba-revised",
    image: "/stamps/genba-revised.png",
    imageAlt: "了解です！",
    titleJa: "通信工事イルカ 現場編（修正版）",
    titleEn: "Telecom Dolphin: Field Edition (Revised)",
    summaryJa:
      "ヘルメット姿の通信工事イルカが、現場への連絡や作業の報告、安全のひと言を伝えます。16枚。",
    summaryEn:
      "The hard-hat dolphin sends site messages, work reports, and short safety lines. 16 stickers.",
    detailJa:
      "以前の「Telecom Construction Dolphin」を描き直した修正版です。ストアの紹介文は「ヘルメット姿の通信工事イルカが、現場への連絡や作業の報告、安全のひと言を伝えます。」。公開ページのプレビューは16枚です。",
    detailEn:
      "A redrawn revision of the earlier “Telecom Construction Dolphin” set. The public preview shows 16 stickers.",
    storeUrl: "https://store.line.me/stickershop/product/38741597/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 16,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "anzen-revised",
    image: "/stamps/anzen-revised.png",
    imageAlt: "指差呼称ヨシ！",
    titleJa: "通信工事イルカ 安全確認編（修正版）",
    titleEn: "Telecom Dolphin: Safety Check Edition (Revised)",
    summaryJa:
      "ヘルメット姿の通信工事イルカが、指差呼称や安全確認のひと言を、現場の仲間へ伝えます。24枚。",
    summaryEn:
      "The hard-hat dolphin shares point-and-call and safety-check phrases with the crew. 24 stickers.",
    detailJa:
      "以前の「Telecom Construction Dolphin SC Edition」を描き直した、安全確認の「ヨシ！」シリーズの修正版です。公開ページのプレビューは24枚です。",
    detailEn:
      "A redrawn revision of the earlier “SC Edition”, the safety-check “Yoshi!” series. The public preview shows 24 stickers.",
    storeUrl: "https://store.line.me/stickershop/product/38741628/ja",
    status: "sale",
    verifiedLive: true,
    stickerCount: 24,
    creator: LINE_AUTHOR_NAME,
  },
  {
    id: "newyear",
    image: "/stamps/newyear.png",
    imageAlt: "今年もお世話になりました",
    titleJa: "通信工事イルカ 年末年始編",
    titleEn: "Telecom Dolphin: Year-End and New Year",
    summaryJa: "審査中・近日公開。謹賀新年や「今年もお世話になりました」など、年末年始のあいさつを集めました。",
    summaryEn: "In review. Year-end and New Year greetings from the hard-hat dolphin.",
    detailJa:
      "年末年始編は2026年12月18日に審査へ出しました。2026年12月26日時点でLINE STOREの制作者ページにはまだ載っていないため、ストアへのリンクは出していません。",
    detailEn:
      "Submitted for review on December 18, 2026. As of December 26, 2026 it is not yet on the LINE STORE creator page, so there is no store link.",
    storeUrl: "",
    status: "review",
    verifiedLive: false,
    stickerCount: 16,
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
