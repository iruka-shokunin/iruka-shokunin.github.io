import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { copy } from "../i18n.ts";
import { LangProvider } from "../lang.tsx";
import { AnimeTeaser } from "./AnimeTeaser.tsx";

describe("anime teaser", () => {
  it("announces the safety anime without naming a company or an AI tool", () => {
    const html = renderToStaticMarkup(createElement(LangProvider, null, createElement(AnimeTeaser)));
    expect(html).toContain("次回予告");
    expect(html).toContain("whitespace-nowrap");
    expect(html).toContain(">イルカ職人の</span>");
    expect(html).toContain(">安全啓発アニメ</span>");
    expect(html).toContain("現場で本当にあった『ヒヤリ』を、イルカ職人がわかりやすく伝えます。");
    expect(html).toContain("近日公開");
    expect(html).toContain("今日もご安全に");
    expect(html).toContain('src="/anime/teaser.mp4"');
    expect(html).toContain('poster="/anime/teaser.webp"');
    expect(html).toContain("playsInline");
    expect(html).toContain("autoPlay");
    expect(html).toContain("loop");
    expect(html).toContain("muted");
    expect(html).toContain("音を出す");
    const wording = [
      copy.ja.teaserLabel,
      copy.ja.teaserTitle,
      copy.ja.teaserLead,
      copy.ja.teaserBadge,
      copy.ja.teaserEnd,
      copy.en.teaserTitle,
      copy.en.teaserLead,
    ].join("\n");
    expect(wording).not.toMatch(/NTT|Manus|Muse|Grok|Cue/);
    expect(copy.en.teaserLabel).toBe("Coming soon");
    expect(copy.en.teaserTitle).toBe("Iruka Shokunin safety anime");
    expect(copy.en.teaserEnd).toBe("今日もご安全に");
    expect(copy.ja.worksKicker).toBe("02");
    expect(copy.ja.stickersKicker).toBe("03");
    expect(copy.ja.contactKicker).toBe("06");
  });
});
