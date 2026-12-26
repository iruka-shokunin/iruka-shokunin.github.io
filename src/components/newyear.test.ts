import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CHRISTMAS } from "../christmas.ts";
import { NEWYEAR } from "../newyear.ts";
import { copy } from "../i18n.ts";
import { ChristmasLights, ChristmasSnow } from "./Christmas.tsx";
import { NewYearBand, NewYearFlecks } from "./NewYear.tsx";

describe("new year switch", () => {
  it("turns the Christmas layer off and the New Year layer on", () => {
    expect(CHRISTMAS).toBe(false);
    expect(NEWYEAR).toBe(true);
    expect(renderToStaticMarkup(createElement(ChristmasLights))).toBe("");
    expect(renderToStaticMarkup(createElement(ChristmasSnow))).toBe("");
    const band = renderToStaticMarkup(createElement(NewYearBand));
    expect(band).toContain("ny-band");
    expect(renderToStaticMarkup(createElement(NewYearFlecks))).toContain("ny-flecks");
    expect(copy.ja.nyBanner).toBe("あけまして おめでとうございます".replace(" ", ""));
    expect(copy.en.nyBanner).toBe("Happy New Year");
  });
});
