import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LangProvider } from "../lang.tsx";
import { Header } from "./Header.tsx";

function markup() {
  return renderToStaticMarkup(createElement(LangProvider, null, createElement(Header)));
}

describe("header", () => {
  it("keeps a slim mobile bar and a desktop nav that cannot break per character", () => {
    const html = markup();
    expect(html).toContain("メニューを開く");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("md:hidden");
    expect(html).toContain("whitespace-nowrap");
    expect(html).toContain("md:inline-flex");
    expect(html).not.toContain("メニューを閉じる");
    const contactButtons = html.split("お問い合わせ →").length - 1;
    expect(contactButtons).toBe(1);
  });
});
