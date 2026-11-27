import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Shops } from "../components/Shops.tsx";
import { LangProvider } from "../lang.tsx";
import { REGIONS, shopPhotos, shops, shopsByRegion, type Shop } from "./shops.ts";

function markup(items?: Shop[], unlocked?: boolean) {
  return renderToStaticMarkup(createElement(LangProvider, null, createElement(Shops, { items, unlocked })));
}

describe("secret shops", () => {
  it("renders every shop, the note, and the bonjiri photo", () => {
    const html = markup();
    const posted = shops.filter((shop) => shop.xUrl);
    const hidden = shops.filter((shop) => !shop.xUrl);
    for (const shop of posted) {
      expect(html).toContain(shop.name);
      expect(html).toContain(shop.comment);
      expect(html).toContain(shop.genre);
      expect(html).toContain(`${shop.prefecture}・${shop.area}`);
      expect(html).toContain(`href="${shop.mapUrl.replaceAll("&", "&amp;")}"`);
      expect(html).toContain(`href="${shop.xUrl}"`);
    }
    for (const shop of hidden) {
      expect(html).not.toContain(shop.name);
      expect(html).not.toContain(shop.comment);
      expect(html).not.toContain(`${shop.prefecture}・${shop.area}`);
      expect(html).not.toContain(`href="${shop.mapUrl.replaceAll("&", "&amp;")}"`);
      expect(html).toContain(shop.genre);
      for (const photo of shopPhotos(shop)) {
        expect(html).not.toContain(photo.src);
        expect(html).not.toContain(photo.alt);
      }
    }
    expect(html).toContain("合言葉クイズ");
    expect(html).toContain("イルカ職人のYouTubeを最後まで聞くと、毎回同じひとことで締めています。そのひとことは？");
    expect(html).toContain("ヒントを見る");
    expect(html).not.toContain("YouTube動画のいちばん最後に言っています");
    expect(html).not.toContain("現場でよく使うあいさつです");
    expect(html).not.toContain("○○も○安全に（7文字）");
    expect(html).toContain("YouTubeを見る");
    expect(html).toContain('href="https://www.youtube.com/@IrukaJazzLounge"');
    expect(html).toContain("Xに載せていない裏リスト");
    expect(html).toContain("合言葉クイズに正解すると、Xに載せていないお店が見られます");
    expect(html).toContain('data-secret="locked"');
    expect(html).not.toContain("今日もご安全に");
    expect(html).not.toContain("きょうもごあんぜんに");
    expect(html).not.toContain("今日も御安全に");
    expect(html).toContain("営業時間・定休日は変わることがあります。お出かけ前にお店の情報をご確認ください。");
    expect(html).not.toContain('alt="鳥伴のぼんじり"');
    expect(html).not.toContain('src="/shops/torihan-bonjiri.webp"');
    expect(html).not.toContain("学生のときにアメリカで食べて感動した店。");
    expect(html).not.toContain("ミズィトラ");

    const open = markup(undefined, true);
    for (const shop of shops) {
      expect(open).toContain(shop.name);
      expect(open).toContain(shop.comment);
      expect(open).toContain(`href="${shop.mapUrl.replaceAll("&", "&amp;")}"`);
    }
    expect(open).toContain('data-secret="open"');
    expect(open).toContain("正解！最後まで見てくれてありがとう。今日もご安全に！");
    expect(open).toContain('alt="鳥伴のぼんじり"');
    expect(open).toContain('src="/shops/torihan-bonjiri.webp"');
    expect(open).toContain("学生のときにアメリカで食べて感動した店。");
    expect(open).toContain("びっくり。昔は関東にも何店舗かあって、川越店にも行った。");
    expect(open).toContain("ブラウンバター＆ミゼトラチーズのスパゲティ。");
    expect(open).toContain('alt="神戸店で食べたミゼトラチーズのスパゲティ"');
    expect(open).toContain('src="/shops/osf-kobe-mizithra.webp"');
    expect(open).toContain('alt="名古屋店のミゼトラチーズのスパゲティ"');
    expect(open).toContain('src="/shops/osf-nagoya-mizithra.webp"');
    expect(open).toContain('alt="名古屋店のカルボナーラ"');
    expect(open).toContain('src="/shops/osf-nagoya-carbonara.webp"');
    expect(open).toContain('alt="泰山の牛タン"');
    expect(open).toContain('src="/shops/taizan-tan.webp"');
    expect(open).toContain('alt="泰山のロース"');
    expect(open).toContain('src="/shops/taizan-rosu.webp"');
    const nagoya = shops.find((shop) => shop.name === "オールド・スパゲティ・ファクトリー 名古屋店");
    expect(shopPhotos(nagoya!).map((photo) => photo.src)).toEqual([
      "/shops/osf-nagoya-mizithra.webp",
      "/shops/osf-nagoya-carbonara.webp",
    ]);
    const byRegion = Object.fromEntries(shopsByRegion().map((group) => [group.region, group.shops.map((shop) => shop.name)]));
    expect(byRegion["中部/東海"]).toContain("オールド・スパゲティ・ファクトリー 名古屋店");
    expect(byRegion["近畿"]).toContain("オールド・スパゲティ・ファクトリー 神戸店");
    expect(byRegion["中部/東海"]).not.toContain("オールド・スパゲティ・ファクトリー 神戸店");
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('target="_blank"');
    expect(html).not.toContain("仙台市青葉区国分町");
    expect(open).toContain("仙台市青葉区国分町");
    expect(shops.filter((shop) => shop.name.includes("泰山")).map((shop) => shop.name)).toEqual([
      "焼肉 泰山 国分町総本店",
      "焼肉 泰山 越谷店",
    ]);
    const honten = shops.find((shop) => shop.name === "焼肉 泰山 国分町総本店");
    expect(honten?.officialUrl).toBe("https://www.yakiniku-taizan.com/");
    expect(honten?.prefecture).toBe("宮城県");

    const order = REGIONS.join("|");
    const seen = shopsByRegion()
      .map((group) => group.region)
      .join("|");
    expect(order.indexOf(seen.split("|")[0] ?? "")).toBe(0);
    expect(seen).toBe("北海道|東北|関東|中部/東海|近畿|四国|九州");
  });

  it("shows a placeholder when a comment is empty and keeps an optional photo", () => {
    const blank: Shop = {
      name: "仮の店",
      prefecture: "北海道",
      area: "札幌市",
      genre: "テスト",
      comment: "",
      xUrl: "https://x.com/example/status/1",
      mapUrl: "https://example.com/map",
      status: "営業中",
    };
    const html = markup([blank]);
    expect(html).toContain("コメント準備中");
    expect(html).not.toContain("<img");
    const withPhoto = markup([
      { ...blank, comment: "ひとこと", photo: { src: "/shops/later.webp", alt: "仮の写真" } },
    ]);
    expect(withPhoto).toContain('src="/shops/later.webp"');
    expect(withPhoto).toContain('alt="仮の写真"');
    const pair = markup([
      {
        ...blank,
        comment: "ふたつ",
        photos: [
          { src: "/shops/a.webp", alt: "一枚目" },
          { src: "/shops/b.webp", alt: "二枚目" },
        ],
      },
    ]);
    expect(pair).toContain('alt="一枚目"');
    expect(pair).toContain('alt="二枚目"');
    expect(shopPhotos({ ...blank, photos: [{ src: "/a.webp", alt: "a" }, { src: "/b.webp", alt: "b" }] })).toHaveLength(2);
  });
});
