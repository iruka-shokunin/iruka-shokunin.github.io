export const REGIONS = ["北海道", "東北", "関東", "中部/東海", "近畿", "四国", "九州"] as const;

export type Region = (typeof REGIONS)[number];

export type ShopPhoto = {
  src: string;
  alt: string;
};

export type Shop = {
  name: string;
  prefecture: string;
  area: string;
  genre: string;
  comment: string;
  xUrl: string | null;
  mapUrl: string;
  officialUrl?: string | null;
  status: string;
  /** One photo. Prefer `photos` when a shop has several. */
  photo?: ShopPhoto;
  photos?: ShopPhoto[];
};

export function shopPhotos(shop: Shop): ShopPhoto[] {
  if (shop.photos && shop.photos.length > 0) return shop.photos;
  return shop.photo ? [shop.photo] : [];
}

const PREFECTURE_REGION: Record<string, Region> = {
  北海道: "北海道",
  青森県: "東北",
  岩手県: "東北",
  宮城県: "東北",
  秋田県: "東北",
  山形県: "東北",
  福島県: "東北",
  茨城県: "関東",
  栃木県: "関東",
  群馬県: "関東",
  埼玉県: "関東",
  千葉県: "関東",
  東京都: "関東",
  神奈川県: "関東",
  新潟県: "中部/東海",
  富山県: "中部/東海",
  石川県: "中部/東海",
  福井県: "中部/東海",
  山梨県: "中部/東海",
  長野県: "中部/東海",
  岐阜県: "中部/東海",
  静岡県: "中部/東海",
  愛知県: "中部/東海",
  三重県: "中部/東海",
  滋賀県: "近畿",
  京都府: "近畿",
  大阪府: "近畿",
  兵庫県: "近畿",
  奈良県: "近畿",
  和歌山県: "近畿",
  徳島県: "四国",
  香川県: "四国",
  愛媛県: "四国",
  高知県: "四国",
  福岡県: "九州",
  佐賀県: "九州",
  長崎県: "九州",
  熊本県: "九州",
  大分県: "九州",
  宮崎県: "九州",
  鹿児島県: "九州",
  沖縄県: "九州",
};

export function regionOf(prefecture: string): Region {
  const region = PREFECTURE_REGION[prefecture];
  if (!region) throw new Error(`unknown prefecture: ${prefecture}`);
  return region;
}

export const shops: Shop[] = [
  {
    name: "洋麺茶屋 牧家（ボッカ）伊達店",
    area: "伊達市（道の駅 だて歴史の杜）",
    prefecture: "北海道",
    genre: "洋食・パスタ",
    comment:
      "10年くらい前に行ったけど、今でも美味しかったのを覚えてる。メニューと値段は覚えていない。北海道で勧めるのは、函館・室蘭あたりで半年ほど現場に入ったときのこの店と軍川だけ。",
    xUrl: null,
    mapUrl: "https://www.bocca.co.jp/shops/date.html",
    status: "営業中",
  },
  {
    name: "バーベキューハウス軍川",
    area: "七飯町",
    prefecture: "北海道",
    genre: "焼肉・ステーキ",
    comment:
      "北海道の現場に行ってたときに通った店で、ここのランプステーキが絶品。当時は店内ではなく、ランプ約2人前で約7,000円のテイクアウトをホテルで焼いた（今も持ち帰りできるかはわからない）。",
    xUrl: "https://x.com/iruka_shokunin/status/2121074984319955067",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=バーベキューハウス軍川+北海道亀田郡七飯町字上軍川436-1",
    status: "営業中",
  },
  {
    name: "焼肉 泰山 国分町総本店",
    area: "仙台市青葉区国分町",
    prefecture: "宮城県",
    genre: "焼肉",
    comment: "全国の現場を回ってきた中で、自分の中で最高ランクの焼肉。オーナーとは10年以上の付き合い。好きなのは牛タンとロース。",
    xUrl: null,
    mapUrl: "https://maps.app.goo.gl/mTzg81LDudJUHoD28",
    officialUrl: "https://www.yakiniku-taizan.com/",
    status: "営業中",
    photos: [
      { src: "/shops/taizan-tan.webp", alt: "泰山の牛タン" },
      { src: "/shops/taizan-rosu.webp", alt: "泰山のロース" },
    ],
  },
  {
    name: "そば処 べにばな庵",
    area: "尾花沢市（徳良湖温泉 花笠の湯内）",
    prefecture: "山形県",
    genre: "そば",
    comment:
      "現場の昼休憩によく通った。ざるそば（通称、板そば。黒っぽい10割蕎麦）が最高に美味くて、値段も安い。食事だけでも入れる。水曜定休。",
    xUrl: "https://x.com/iruka_shokunin/status/2121892590647919060",
    mapUrl: "https://goshozan.net/hanagasanoyu/eat/",
    status: "営業中",
  },
  {
    name: "焼肉 泰山 越谷店",
    area: "越谷市",
    prefecture: "埼玉県",
    genre: "焼肉",
    comment: "最高ランクの焼肉 泰山の系列店。関東の現場ならこっち。",
    xUrl: "https://x.com/iruka_shokunin/status/2121080062573416662",
    mapUrl: "https://www.yakiniku-taizan.com/koshigaya/",
    status: "営業中",
  },
  {
    name: "ホルモン焼道場 蔵（赤坂店）",
    area: "東京都港区赤坂",
    prefecture: "東京都",
    genre: "ホルモン・焼肉",
    comment:
      "東京出張ならここ。鮮度が命の本物のホルモンとA5の黒毛和牛で、食べたものは全部おいしかった。早い時間に行くのが鉄則で、予約は必須（二人で飲み物なしなら1万円くらい）。",
    xUrl: "https://x.com/iruka_shokunin/status/2121153537099125121",
    mapUrl: "https://e-kura.org/shop/akasaka/",
    status: "営業中",
  },
  {
    name: "OYSTER BAR 酒肆石花",
    area: "名古屋市中区錦",
    prefecture: "愛知県",
    genre: "オイスターバー",
    comment:
      "10年くらい前に行った、席の少ない小さなオイスターバー。自分は牡蠣が食べられないけど、メニューにないクリームパスタとペペロンチーノがすごく美味しかった。値段は普通で、予約は不要。",
    xUrl: null,
    mapUrl: "https://www.hotpepper.jp/strJ000705358/",
    status: "営業中",
  },
  {
    name: "オールド・スパゲティ・ファクトリー 名古屋店",
    area: "名古屋市南区三条",
    prefecture: "愛知県",
    genre: "パスタ・洋食",
    comment:
      "学生のときにアメリカで食べて感動した店。帰国して母に話したら『日本にもあるよ』と言われてびっくり。昔は関東にも何店舗かあって、川越店にも行った。神戸店も名古屋店もメニューは同じで、おすすめはブラウンバター＆ミゼトラチーズのスパゲティ。",
    xUrl: null,
    mapUrl: "https://maps.app.goo.gl/2XxcbVC2ELr921Jz9",
    status: "営業中",
    photos: [
      { src: "/shops/osf-nagoya-mizithra.webp", alt: "名古屋店のミゼトラチーズのスパゲティ" },
      { src: "/shops/osf-nagoya-carbonara.webp", alt: "名古屋店のカルボナーラ" },
    ],
  },
  {
    name: "焼肉 燈道",
    area: "長浜市",
    prefecture: "滋賀県",
    genre: "焼肉",
    comment: "8年くらい前に行った。近江牛の刺身が美味い。値段はちょい高めだけど、それだけの価値はある。予約は必須。",
    xUrl: "https://x.com/iruka_shokunin/status/2121901400036905273",
    mapUrl: "https://tohdoh-nagahama.owst.jp/",
    status: "営業中",
  },
  {
    name: "大阪生野お好み焼き 桃太郎 新深江本店",
    area: "大阪市東成区大今里南",
    prefecture: "大阪府",
    genre: "お好み焼き",
    comment: "大阪の知り合いに教えてもらった、めっちゃうまいお好み焼き屋さん。おすすめはじゃがいも入り。",
    xUrl: null,
    mapUrl: "https://maps.app.goo.gl/67urSrwewVEYZ21U6",
    status: "営業中",
  },
  {
    name: "オールド・スパゲティ・ファクトリー 神戸店",
    area: "神戸市中央区東川崎町（ハーバーランド）",
    prefecture: "兵庫県",
    genre: "パスタ・洋食",
    comment:
      "学生のときにアメリカで食べて感動した店。帰国して母に話したら『日本にもあるよ』と言われてびっくり。昔は関東にも何店舗かあって、川越店にも行った。神戸店も名古屋店もメニューは同じで、おすすめはブラウンバター＆ミゼトラチーズのスパゲティ。",
    xUrl: null,
    mapUrl: "https://maps.app.goo.gl/UeLTWkBcPxq1edei8",
    status: "営業中",
    photo: { src: "/shops/osf-kobe-mizithra.webp", alt: "神戸店で食べたミゼトラチーズのスパゲティ" },
  },
  {
    name: "肉料理 ひら井 八坂通り店",
    area: "松山市（二番町・八坂通り）",
    prefecture: "愛媛県",
    genre: "肉料理",
    comment:
      "料亭のような雰囲気の高級店で、当時は四国三郎牛を出していた。ここは全部がおすすめで、美味すぎて4日連チャン、お土産の巻き寿司も激うま。行ったのは震災前なので、最新情報は確認してから。",
    xUrl: "https://x.com/iruka_shokunin/status/2121904602346070319",
    mapUrl: "https://tabelog.com/ehime/A3801/A380101/38006166/",
    status: "営業中",
  },
  {
    name: "焼とり 鳥伴",
    area: "諫早市高城町",
    prefecture: "長崎県",
    genre: "焼き鳥",
    comment: "おすすめはぼんじり。",
    xUrl: null,
    mapUrl: "https://maps.app.goo.gl/fDAy1ikFU5wKrjYSA",
    status: "営業中",
    photo: { src: "/shops/torihan-bonjiri.webp", alt: "鳥伴のぼんじり" },
  },
];

export function shopsByRegion(list: Shop[] = shops) {
  return REGIONS.map((region) => ({
    region,
    shops: list.filter((shop) => regionOf(shop.prefecture) === region),
  })).filter((group) => group.shops.length > 0);
}
