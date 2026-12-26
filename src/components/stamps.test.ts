import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { stickerSets } from "../data/stickers.ts";
import { LangProvider } from "../lang.tsx";
import { LineStamps } from "./LineStamps.tsx";
import { Works } from "./Works.tsx";

function markup(node: ReturnType<typeof createElement>) {
  return renderToStaticMarkup(createElement(LangProvider, null, node));
}

describe("stamp images", () => {
  it("shows each set on the work cards and the tickets", () => {
    const works = markup(createElement(Works));
    const tickets = markup(createElement(LineStamps));
    for (const set of stickerSets) {
      expect(works).toContain(`src="${set.image}"`);
      expect(works).toContain(set.imageAlt);
      expect(tickets).toContain(`src="${set.image}"`);
      expect(tickets).toContain(set.imageAlt);
    }
    expect(tickets).toContain("審査中・近日公開");
    expect(tickets).toContain("/stamps/newyear.png");
    expect(tickets).not.toContain("/stamps/santa-dolphin.png");
    expect(tickets).not.toContain("49348722");
    expect(works).toContain("/iruka-hero.webp");
  });
});
