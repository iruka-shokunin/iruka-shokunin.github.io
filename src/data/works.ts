import { liveStoreUrl, stickerSets, type StickerSet } from "./stickers.ts";

export type WorkCategory = "stamp" | "puzzle" | "jazz" | "video" | "writing" | "sns";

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
    id: "puzzle-solitaire",
    category: "puzzle",
    titleJa: "通信イルカのパズル 其の参 ソリティア",
    titleEn: "Telecom Dolphin Puzzle III: Solitaire",
    summaryJa: "通信工事するイルカの、広告なしソリティア（トライピークス）。ブラウザで遊べます。",
    summaryEn: "An ad-free tri-peaks solitaire with the telecom dolphin, playable in the browser.",
    badgeJa: "ブラウザ",
    badgeEn: "Browser",
    accent: "orange",
    links: [
      {
        href: "https://iruka-shokunin.github.io/iruka-solitaire/",
        labelJa: "ソリティアを遊ぶ",
        labelEn: "Play Solitaire",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "トライピークスのソリティア",
        titleEn: "Tri-peaks solitaire",
        bodyJa:
          "画面上の名前は「通信イルカのパズル 其の参 〜ソリティア〜」。広告なしで、ホーム画面に追加して遊べます。",
        bodyEn:
          "On the page it is called Telecom Dolphin Puzzle III: Solitaire. No ads, and it can be added to the home screen.",
      },
      {
        titleJa: "BGMはジャズ",
        titleEn: "Jazz background music",
        bodyJa: "パズルの其の壱・其の弐と同じく、イルカ職人の作品として公開しています。",
        bodyEn: "Published alongside Puzzle I and Puzzle II as part of the Iruka Shokunin works.",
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
      {
        href: "https://www.youtube.com/watch?v=Om0GZ1x7oUo",
        labelJa: "最新作：聖夜から雪夜へ",
        labelEn: "Latest: Christmas & Winter Jazz",
      },
      {
        href: "https://www.youtube.com/@IrukaJazzLounge/shorts",
        labelJa: "ジャズのShorts",
        labelEn: "Jazz Shorts",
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
      {
        titleJa: "冬とクリスマスの作業用BGM",
        titleEn: "Winter and Christmas background music",
        bodyJa:
          "その後、「雪の夜カフェで仕事終わりの1杯」（約70分）、「クリスマスジャズ・仕事終わりの1杯」（約75分）、「聖夜から雪夜へ」（約76分）を公開しました。短いジャズのShortsも並んでいます。",
        bodyEn:
          "Later uploads: a snowy-night cafe mix (about 70 minutes), a cozy Christmas jazz mix (about 75 minutes), and “Christmas & Winter Jazz” (about 76 minutes), plus short jazz Shorts.",
      },
    ],
  },
  {
    id: "safety-shorts",
    category: "video",
    titleJa: "安全の鉄則 Shorts・イルカ職人クイズ",
    titleEn: "Safety Rules Shorts & Iruka Quiz",
    summaryJa: "イルカ職人のYouTubeチャンネルで公開中の縦型ショート動画です。",
    summaryEn: "Vertical short videos published on the Iruka Shokunin YouTube channel.",
    badgeJa: "YouTube Shorts",
    badgeEn: "YouTube Shorts",
    accent: "magenta",
    links: [
      {
        href: "https://www.youtube.com/shorts/tlBfBQzPrPk",
        labelJa: "安全の鉄則 p.2・3",
        labelEn: "Safety Rules p.2–3",
      },
      {
        href: "https://www.youtube.com/shorts/QFNCb6csJJQ",
        labelJa: "イルカ職人クイズ",
        labelEn: "Iruka Quiz",
      },
      {
        href: "https://www.youtube.com/@IrukaShokunin/shorts",
        labelJa: "チャンネルのShorts",
        labelEn: "Channel Shorts",
      },
    ],
    pending: false,
    slides: [
      {
        titleJa: "安全の鉄則 p.2・3",
        titleEn: "Safety Rules p.2–3",
        bodyJa:
          "「現場の事故は単純ミスから！安全宣言と3つの基本動作【安全の鉄則 p.2・3】」。安全宣言と3つの基本動作を、短い動画で伝えます。",
        bodyEn:
          "“Site accidents start from simple mistakes! The safety declaration and three basic actions.” A short video on the safety declaration and three basics.",
      },
      {
        titleJa: "光ファイバーをつなぐのは、のり？ 熱？",
        titleEn: "Glue or heat: how is optical fiber joined?",
        bodyJa: "「光ファイバーをつなぐのは、のり？ 熱？｜イルカ職人クイズ」。続きの安全の鉄則Shortsは制作中です。",
        bodyEn: "“Glue or heat: how is optical fiber joined? | Iruka Quiz.” More Safety Rules Shorts are in production.",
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
      {
        href: "https://note.com/irukashokunin/n/n4c8c7c52274b",
        labelJa: "AI4人会議 第1回",
        labelEn: "AI meeting, part 1",
      },
      {
        href: "https://note.com/irukashokunin/n/nd6c9809c362f",
        labelJa: "AI4人会議 第2回",
        labelEn: "AI meeting, part 2",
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
      {
        titleJa: "AI会議シリーズと朝の連載",
        titleEn: "AI meeting series and morning posts",
        bodyJa:
          "「スマホ1台で完結。AI4人会議で職人がパソコンを開かなくても回るようになった話」と「スマホ1台×AI4人会議 第2回：テストは合格でも、まだ出さない。」。ほかに、光回線の話の連載や、毎朝のAIとの仕事の工夫の記事があります。",
        bodyEn:
          "Two AI-meeting articles, plus the fiber-internet series and morning articles about working with AI.",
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
