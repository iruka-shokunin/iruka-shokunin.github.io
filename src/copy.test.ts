import { describe, expect, it } from "vitest";
import { contactConfig } from "./contact-config.ts";
import { copy } from "./i18n.ts";

describe("profile copy", () => {
  it("keeps the motto and the Apps Script endpoint, with no private email", () => {
    expect(`${copy.ja.heroMottoBefore}${copy.ja.heroMottoMid}${copy.ja.heroMottoEm}`).toBe(
      "見えない所こそ、丁寧に。",
    );
    expect(contactConfig.provider).toBe("gas");
    expect(contactConfig.endpoint).toBe(
      "https://script.google.com/macros/s/AKfycbyn8lGoGEXaTMUyRw2dewP-IPWZJoIxuj7hvr-WF_fl1JhaoT3-Ng3WQQaT5ujPuasv/exec",
    );
    expect(JSON.stringify(contactConfig)).not.toMatch(/@/);
    expect(copy.ja.unconfiguredTitle).toBe("送信先が未設定です");
    expect(copy.ja.stats.yearsSuffix).toBe("年+");
    expect(`${copy.ja.analyticsBefore}${copy.ja.analyticsLink}${copy.ja.analyticsAfter}`).toBe(
      "このサイトでは、訪問者の傾向を知るためにGoogleアナリティクスを使っています（個人を特定する情報は集めません）。",
    );
  });

  it("does not publish a phone number or a private email address", () => {
    const blob = JSON.stringify(copy);
    expect(blob).not.toMatch(/0\d{1,4}-\d{1,4}-\d{3,4}/);
    expect(blob).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  });
});
