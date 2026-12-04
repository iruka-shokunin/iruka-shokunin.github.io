import { liveStoreUrl, stickerSets, type StickerSet } from "./stickers.ts";

export type WorkCategory = "stamp" | "puzzle" | "jazz" | "writing" | "sns";

export type WorkLink = {
  href: string;
  labelJa: string;
  labelEn: string;
};

export type WorkSlide = {
  titleJa: string;
  titleEn: string;
  bodyJa: string;
  bodyEn: string;
};

export type Work = {
  id: string;
  category: WorkCategory;
  titleJa: string;
  titleEn: string;
  summaryJa: string;
  summaryEn: string;
  badgeJa: string;
  badgeEn: string;
  accent: "yellow" | "magenta" | "cyan" | "orange";
  links: WorkLink[];
  pending: boolean;
  image?: string;
  imageAlt?: string;
  slides: WorkSlide[];
};

const accents = ["yellow", "magenta", "cyan", "orange"] as const;

function stampWork(set: StickerSet, index: number): Work {
  const href = liveStoreUrl(set);
  const countJa = set.stickerCount === null ? "" : `全${set.stickerCount}種。`;
  const countEn = set.stickerCount === null ? "" : `${set.stickerCount} stickers. `;
  return {
    id: `stamp-${set.id}`,
    category: "stamp",
    titleJa: set.titleJa,
    titleEn: set.titleEn,
    summaryJa: `${countJa}${set.summaryJa}`,
    summaryEn: `${countEn}${set.summaryEn}`.trim(),
    badgeJa: href ? "販売中" : "審査中・近日公開",
    badgeEn: href ? "On sale" : "In review · soon",
    accent: accents[index % accents.length] ?? "yellow",
    links: href
      ? [{ href, labelJa: "LINE STOREで見る", labelEn: "View on LINE STORE" }]
      : [],
    pending: href === null,
    image: set.image,
    imageAlt: set.imageAlt,
    slides: [
      {
        titleJa: set.titleJa,
        titleEn: set.titleEn,
        bodyJa: set.detailJa,
        bodyEn: set.detailEn,
      },
      {
        titleJa: href ? "ストアで開く" : "審査中・近日公開",
        titleEn: href ? "Open the store" : "In review · soon",
        bodyJa: href
          ? `制作者名は ${set.creator} です。下のボタンが、確認済みのLINE STOREです。`
          : "審査が終わるまで、ストアへのリンクは出していません。公開されたら、ここから開けるようにします。",
        bodyEn: href
          ? `The seller on LINE STORE is ${set.creator}. The button below is the checked store page.`
          : "No store link until the set is published. It will open from here after that.",
      },
    ],
  };
}

export const works: Work[] = [
  ...stickerSets.map(stampWork),
  {
    id: "puzzle-hai",
    category: "puzzle",
    titleJa: "通信イルカのパズル 其の壱 牌つなぎ",
    titleEn: "Telecom Dolphin Puzzle I: Tile Link",
    summaryJa: "牌のペアをつないで盤面を開通させる、ブラウザの上海パズル。",
    summaryEn: "A browser Shanghai puzzle: connect matching tiles and clear the board.",
    badgeJa: "ブラウザ",
    badgeEn: "Browser",
    accent: "cyan",
    links: [
      {
        href: "https://iruka-shokunin.github.io/iruka-shanghai/",
        labelJa: "牌つなぎを遊ぶ",
        labelEn: "Play Tile Link",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "牌をつないで開通",
        titleEn: "Connect tiles, open the line",
        bodyJa:
          "画面上の名前は「イルカの上海 〜通信工事するイルカ〜」。同じ牌のペアをつないで、盤面を開通させます。",
        bodyEn:
          "On the page it is called Iruka Shanghai. Connect matching tiles and clear a path across the board.",
      },
      {
        titleJa: "広告なし、オフラインでも",
        titleEn: "No ads, and it plays offline",
        bodyJa:
          "公開ページには、広告なし、電波がなくても遊べる、とあります。BGMはオールドジャズです。",
        bodyEn:
          "The public page says there are no ads and it plays without a signal. The BGM is old jazz.",
      },
    ],
  },
  {
    id: "puzzle-blast",
    category: "puzzle",
    titleJa: "通信イルカのパズル 其の弐 ブラスト",
    titleEn: "Telecom Dolphin Puzzle II: Blast",
    summaryJa: "タップでもスワイプでも進めるブラスト。手数をやりくりするパズルです。",
    summaryEn: "A blast puzzle you can tap or swipe, played out in a limited number of moves.",
    badgeJa: "ブラウザ",
    badgeEn: "Browser",
    accent: "magenta",
    links: [
      {
        href: "https://iruka-shokunin.github.io/iruka-blast/",
        labelJa: "ブラストを遊ぶ",
        labelEn: "Play Blast",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "タップか、スワイプ",
        titleEn: "Tap or swipe",
        bodyJa:
          "画面上の名前は「イルカのブラスト 〜通信工事するイルカ〜」。タップでもスワイプでも遊べます。",
        bodyEn:
          "On the page it is called Iruka Blast. You can play with a tap or a swipe.",
      },
      {
        titleJa: "手数が尽きたら工事延期",
        titleEn: "Out of moves, the job is postponed",
        bodyJa: "手数を使い切ると「工事延期」。残りを見ながら、盤面を進めるパズルです。",
        bodyEn:
          "When the moves run out, the page calls it a postponed job. You spend the remaining moves to clear the board.",
      },
    ],
  },
  {
    id: "jazz",
    category: "jazz",
    titleJa: "Iruka Jazz Lounge",
    titleEn: "Iruka Jazz Lounge",
    summaryJa: "1940年代のスウィングを流すYouTube。Vol.1は約80分のインストゥルメンタルです。",
    summaryEn:
      "A YouTube channel of 1940s swing. Vol.1 is about 80 minutes of instrumental music.",
    badgeJa: "YouTube",
    badgeEn: "YouTube",
    accent: "yellow",
    links: [
      {
        href: "https://www.youtube.com/@IrukaJazzLounge",
        labelJa: "チャンネルを開く",
        labelEn: "Open the channel",
      },
      {
        href: "https://youtu.be/9mSDKYP1hiM",
        labelJa: "Vol.1を見る",
        labelEn: "Watch Vol.1",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "夜のラウンジ",
        titleEn: "A late lounge",
        bodyJa:
          "チャンネル名は Iruka Jazz Lounge。1940年代のゆったりしたスウィングを、仕事のあとや読書むけに流すチャンネルです。",
        bodyEn:
          "The channel is Iruka Jazz Lounge: mellow 1940s swing for after work or for reading.",
      },
      {
        titleJa: "Vol.1 約80分",
        titleEn: "Vol.1, about 80 minutes",
        bodyJa:
          "「1940年代ジャズラウンジ Vol.1」は、約80分のインストゥルメンタルです。公開されている説明では、Sunoで作った曲を選んでつないだとあります。",
        bodyEn:
          "“1940s Jazz Lounge Vol.1” is about 80 minutes, instrumental. The public description says the tracks were made with Suno and then selected.",
      },
    ],
  },
  {
    id: "note",
    category: "writing",
    titleJa: "note",
    titleEn: "note",
    summaryJa: "現場目線の光回線、LAN、Wi-Fiの話を書いています。",
    summaryEn: "Field notes on fiber, LAN, and Wi-Fi.",
    badgeJa: "文章",
    badgeEn: "Writing",
    accent: "orange",
    links: [
      {
        href: "https://note.com/irukashokunin",
        labelJa: "noteを開く",
        labelEn: "Open note",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "現場から書く",
        titleEn: "Written from the job site",
        bodyJa:
          "公開プロフィールには、光回線・LAN・Wi-Fiの話を現場目線で書く、とあります。スタンプとパズルのこともそこにまとまっています。",
        bodyEn:
          "The public profile says the pieces are field notes on fiber, LAN, and Wi-Fi, along with the stickers and the puzzles.",
      },
      {
        titleJa: "noteのページ",
        titleEn: "The note page",
        bodyJa: "記事の一覧は note のプロフィールから読めます。",
        bodyEn: "The article list lives on the note profile.",
      },
    ],
  },
  {
    id: "substack",
    category: "writing",
    titleJa: "Substack",
    titleEn: "Substack",
    summaryJa: "現場の話、道中の食べ物、仕事上がりのジャズ。英題は Iruka the Japanese Tradesman。",
    summaryEn:
      "Job sites, food on the road, and after-work jazz. The English title is Iruka the Japanese Tradesman.",
    badgeJa: "文章",
    badgeEn: "Writing",
    accent: "cyan",
    links: [
      {
        href: "https://irukashokunin.substack.com",
        labelJa: "Substackを開く",
        labelEn: "Open Substack",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "Iruka the Japanese Tradesman",
        titleEn: "Iruka the Japanese Tradesman",
        bodyJa:
          "公開の紹介文は、日本の通信・光回線の工事を22年、全国の現場の話、道中の地元の食べ物、仕事上がりのジャズ、です。",
        bodyEn:
          "The public intro: 22 years of telecom and fiber work in Japan, stories from job sites, local food on the road, and jazz after work.",
      },
      {
        titleJa: "英語でも読める場所",
        titleEn: "The English-language home",
        bodyJa: "Substackは、英語の読者に向けた文章の置き場です。",
        bodyEn: "Substack is where the writing for English readers lives.",
      },
    ],
  },
  {
    id: "x",
    category: "sns",
    titleJa: "X @iruka_shokunin",
    titleEn: "X @iruka_shokunin",
    summaryJa: "近況と、スタンプやパズルやジャズの告知です。",
    summaryEn: "Day-to-day notes, and news of the stickers, puzzles, and jazz.",
    badgeJa: "X",
    badgeEn: "X",
    accent: "magenta",
    links: [
      {
        href: "https://x.com/iruka_shokunin",
        labelJa: "Xを開く",
        labelEn: "Open on X",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "@iruka_shokunin",
        titleEn: "@iruka_shokunin",
        bodyJa: "公式のアカウントです。新しいスタンプや動画は、まずここに出ます。",
        bodyEn: "The public account. New stickers and videos show up here first.",
      },
      {
        titleJa: "フォローはXで",
        titleEn: "Follow on X",
        bodyJa: "プロフィールへのリンクだけを置いています。件数などの数字は、ここには書いていません。",
        bodyEn: "Only the profile link is here. Counts and other numbers are left off this page.",
      },
    ],
  },
];
