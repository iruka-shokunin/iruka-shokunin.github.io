import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CHRISTMAS } from "../christmas.ts";
import { copy } from "../i18n.ts";
import { ChristmasLights, ChristmasSnow } from "./Christmas.tsx";

describe("christmas switch", () => {
  it("keeps the seasonal layer behind one flag", () => {
    expect(CHRISTMAS).toBe(false);
    expect(copy.ja.xmasBanner).toBe("メリークリスマス");
    expect(copy.en.xmasBanner).toBe("Merry Christmas");
    expect(copy.ja.xmasMascot).toBe("サンタ帽をかぶったイルカ");
    expect(copy.en.xmasMascot).toBe("Dolphin wearing a Santa hat");
    // Christmas is over: the seasonal layer stays off while the flag is false.
    expect(renderToStaticMarkup(createElement(ChristmasLights))).toBe("");
    expect(renderToStaticMarkup(createElement(ChristmasSnow))).toBe("");
    expect(renderToStaticMarkup(createElement(ChristmasLights))).not.toMatch(/Grok/i);
  });
});
