import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Shops } from "../components/Shops.tsx";
import { LangProvider } from "../lang.tsx";
import { REGIONS, shopPhotos, shops, shopsByRegion, type Shop } from "./shops.ts";

function markup(items?: Shop[]) {
  return renderToStaticMarkup(createElement(LangProvider, null, createElement(Shops, { items })));
}

describe("secret shops", () => {
  it("renders every shop, the note, and the bonjiri photo", () => {
    const html = markup();
    for (const shop of shops) {
      expect(html).toContain(shop.name);
      expect(html).toContain(shop.comment);
      expect(html).toContain(shop.genre);
      expect(html).toContain(`${shop.prefecture}・${shop.area}`);
      expect(html).toContain(`href="${shop.mapUrl.replaceAll("&", "&amp;")}"`);
      if (shop.xUrl) expect(html).toContain(`href="${shop.xUrl}"`);
    }
    expect(html).toContain("営業時間・定休日は変わることがあります。お出かけ前にお店の情報をご確認ください。");
    expect(html).toContain('alt="鳥伴のぼんじり"');
    expect(html).toContain('src="/shops/torihan-bonjiri.webp"');
    expect(html).toContain("学生のときにアメリカで食べて感動した店。");
    expect(html).toContain("びっくり。昔は関東にも何店舗かあって、川越店にも行った。");
    expect(html).toContain("ブラウンバター＆ミゼトラチーズのスパゲティ。");
    expect(html).not.toContain("ミズィトラ");
    expect(html).toContain('alt="神戸店で食べたミゼトラチーズのスパゲティ"');
    expect(html).toContain('src="/shops/osf-kobe-mizithra.webp"');
    expect(html).toContain('alt="名古屋店のミゼトラチーズのスパゲティ"');
    expect(html).toContain('src="/shops/osf-nagoya-mizithra.webp"');
    expect(html).toContain('alt="名古屋店のカルボナーラ"');
    expect(html).toContain('src="/shops/osf-nagoya-carbonara.webp"');
    expect(html).toContain('alt="泰山の牛タン"');
    expect(html).toContain('src="/shops/taizan-tan.webp"');
    expect(html).toContain('alt="泰山のロース"');
    expect(html).toContain('src="/shops/taizan-rosu.webp"');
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
    expect(html).toContain("仙台市青葉区国分町");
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
      xUrl: null,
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
