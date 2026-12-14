import { describe, expect, it } from "vitest";
import { copy } from "../i18n.ts";
import { SHARE_TEXT, SHARE_TITLE, SHARE_URL, shareTargets } from "./ShareButton.tsx";

describe("share", () => {
  it("shares the homepage in Japanese, without hashtags", () => {
    const targets = shareTargets();
    expect(SHARE_URL).toBe("https://iruka-shokunin.github.io/");
    expect(SHARE_TITLE).toBe("イルカ職人");
    expect(SHARE_TEXT).toContain("ヘルメットのイルカ");
    expect(targets.x.startsWith("https://x.com/intent/post?text=")).toBe(true);
    expect(decodeURIComponent(targets.x)).toContain(SHARE_URL);
    expect(decodeURIComponent(targets.x)).not.toContain("#");
    expect(targets.line).toBe(
      "https://social-plugins.line.me/lineit/share?url=https%3A%2F%2Firuka-shokunin.github.io%2F",
    );
    expect(targets.facebook).toBe(
      "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Firuka-shokunin.github.io%2F",
    );
    expect(copy.ja.share).toBe("シェアする");
    expect(copy.ja.shareCopy).toBe("リンクをコピー");
    expect(copy.en.share).toBe("Share");
    expect(copy.en.shareCopy).toBe("Copy link");
  });
});
