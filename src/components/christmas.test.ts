import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CHRISTMAS } from "../christmas.ts";
import { copy } from "../i18n.ts";
import { ChristmasLights, ChristmasSnow } from "./Christmas.tsx";

describe("christmas switch", () => {
  it("keeps the seasonal layer behind one flag", () => {
    expect(CHRISTMAS).toBe(true);
    expect(copy.ja.xmasBanner).toBe("メリークリスマス");
    expect(copy.en.xmasBanner).toBe("Merry Christmas");
    expect(copy.ja.xmasMascot).toBe("サンタ帽をかぶったイルカ");
    expect(copy.en.xmasMascot).toBe("Dolphin wearing a Santa hat");
    const lights = renderToStaticMarkup(createElement(ChristmasLights));
    const snow = renderToStaticMarkup(createElement(ChristmasSnow));
    expect(lights).toContain("xmas-lights");
    expect(lights).toContain("#1F8A3B");
    expect(snow.match(/xmas-snow/g)?.length).toBe(1);
    expect(snow.match(/<span/g)?.length).toBeGreaterThan(12);
    expect(lights).not.toMatch(/Grok/i);
  });
});
