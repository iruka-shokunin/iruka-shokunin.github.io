import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { copy } from "../i18n.ts";
import { LangProvider } from "../lang.tsx";
import { AiTools } from "./AiTools.tsx";
import { Header } from "./Header.tsx";

function markup(node: ReturnType<typeof createElement>) {
  return renderToStaticMarkup(createElement(LangProvider, null, node));
}

describe("AI tools", () => {
  it("lists the three approved tools and no others", () => {
    const html = markup(createElement(AiTools));
    expect(html).toContain("使っているAI");
    expect(html).toContain("仕事で使っているAIです。はじめるときの招待リンクとコードを置いてあります。");
    expect(html).toContain("05");
    expect(html).toContain("Manus");
    expect(html).toContain("Meta Muse（うみ）");
    expect(html).toContain("Cue");
    expect(html).toContain(
      "https://manus.im/invitation/CDJYZDKILFGJSTV?utm_source=invitation&amp;utm_campaign=system_share&amp;utm_medium=social",
    );
    expect(html).toContain("https://muse.ai/join");
    expect(html).toContain("https://cue.im/");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("招待リンクを開く");
    expect(html).toContain("参加ページを開く");
    expect(html).toContain("招待コード：WM9CP1");
    expect(html).toContain("招待コード：WN25Y");
    expect(html).toContain("参加したあと48時間以内に、設定でこのコードを入れると、入れた人とこちらの両方に10億Museトークンが付く、という案内です。");
    expect(html).toContain("メール・通話・タスク向けのパーソナルAIです。いまは招待制です。");
    expect(html).not.toMatch(/Grok|grok/i);
    expect(copy.ja.contactKicker).toBe("06");
    expect(copy.en.aiTitle).toBe("AI I use");
    expect(copy.en.nav.ai).toBe("AI I use");
    expect(copy.en.contactKicker).toBe("06");
    expect(copy.en.aiMuseNote).toContain("1 billion Muse tokens");
    expect(copy.en.aiCueNote).toContain("invite-only");
  });

  it("adds a nav entry that scrolls to the section", () => {
    const html = markup(createElement(Header));
    expect(html).toContain('href="#ai"');
    expect(html).toContain("使っているAI");
  });
});
