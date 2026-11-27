import { describe, expect, it } from "vitest";
import { contactConfig } from "./contact-config.ts";
import { copy } from "./i18n.ts";

describe("profile copy", () => {
  it("keeps the motto and the unconfigured contact endpoint", () => {
    expect(`${copy.ja.heroMottoBefore}${copy.ja.heroMottoMid}${copy.ja.heroMottoEm}`).toBe(
      "見えない所こそ、丁寧に。",
    );
    expect(contactConfig.endpoint).toBe("");
    expect(copy.ja.unconfiguredTitle).toBe("送信先が未設定です");
    expect(copy.ja.notSent).toContain("未設定");
    expect(copy.ja.stats.yearsSuffix).toBe("年+");
  });

  it("does not publish a phone number or a private email address", () => {
    const blob = JSON.stringify(copy);
    expect(blob).not.toMatch(/0\d{1,4}-\d{1,4}-\d{3,4}/);
    expect(blob).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  });
});
