import { describe, expect, it } from "vitest";
import { works } from "./works.ts";
import { LINE_AUTHOR_URL, liveStoreUrl, stickerSets } from "./stickers.ts";

const LIVE = [
  "https://store.line.me/stickershop/product/38206779/ja",
  "https://store.line.me/stickershop/product/38209491/ja",
  "https://store.line.me/stickershop/product/38211631/ja",
  "https://store.line.me/stickershop/product/38741597/ja",
  "https://store.line.me/stickershop/product/38741628/ja",
];

describe("LINE sticker links", () => {
  it("publishes only the store URLs that resolved", () => {
    expect(stickerSets.map((set) => liveStoreUrl(set)).filter(Boolean)).toEqual(LIVE);
    const nagoya = stickerSets.find((set) => set.id === "nagoya");
    expect(nagoya?.storeUrl).toBe(
      "https://store.line.me/stickershop/product/49348722/ja",
    );
    expect(liveStoreUrl(nagoya!)).toBeNull();
    expect(LINE_AUTHOR_URL).toBe("https://store.line.me/stickershop/author/6546799/ja");
    expect(stickerSets.map((set) => set.image)).toEqual([
      "/stamps/hello.png",
      "/stamps/hakata.png",
      "/stamps/tohoku.png",
      "/stamps/nagoya.png",
      "/stamps/genba-revised.png",
      "/stamps/anzen-revised.png",
      "/stamps/newyear.png",
    ]);
    expect(works.filter((work) => work.category === "stamp").map((work) => work.image)).toEqual(
      stickerSets.map((set) => set.image),
    );
    expect(works.filter((work) => work.category !== "stamp").every((work) => work.image === undefined)).toBe(true);
  });

  it("keeps Nagoya out of the anchors and uses the live work links", () => {
    const stampHrefs = works
      .filter((work) => work.category === "stamp")
      .flatMap((work) => work.links.map((link) => link.href));
    expect(stampHrefs).toEqual(LIVE);
    const nagoya = works.find((work) => work.id === "stamp-nagoya");
    expect(nagoya?.links).toEqual([]);
    expect(nagoya?.badgeJa).toBe("審査中・近日公開");
    expect(nagoya?.pending).toBe(true);

    const hrefs = works.flatMap((work) => work.links.map((link) => link.href));
    expect(hrefs).toContain("https://iruka-shokunin.github.io/iruka-shanghai/");
    expect(hrefs).toContain("https://iruka-shokunin.github.io/iruka-blast/");
    expect(hrefs).toContain("https://www.youtube.com/@IrukaJazzLounge");
    expect(hrefs).toContain("https://youtu.be/9mSDKYP1hiM");
    expect(hrefs).toContain("https://note.com/irukashokunin");
    expect(hrefs).toContain("https://irukashokunin.substack.com");
    expect(hrefs).toContain("https://x.com/iruka_shokunin");
    expect(hrefs).not.toContain("https://note.com/akagyu");
    expect(hrefs.some((href) => href.includes("49348722"))).toBe(false);
    for (const href of hrefs) expect(href.startsWith("https://")).toBe(true);
  });
});
