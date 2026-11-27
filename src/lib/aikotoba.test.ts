import { describe, expect, it } from "vitest";
import { answerMatches, hintsAfterWrong, normalizeAnswer, revealNextHint } from "./aikotoba.ts";

describe("password quiz", () => {
  it("normalizes spaces and punctuation before hashing", () => {
    expect(normalizeAnswer("  今日もご安全に！ ")).toBe("今日もご安全に");
    expect(normalizeAnswer("今日も、ご安全に。")).toBe("今日もご安全に");
    expect(normalizeAnswer("きょうも ごあんぜんに")).toBe("きょうもごあんぜんに");
  });

  it("accepts the three phrases and rejects a near miss", async () => {
    expect(await answerMatches("今日もご安全に")).toBe(true);
    expect(await answerMatches(" きょうもごあんぜんに！")).toBe(true);
    expect(await answerMatches("今日も御安全に")).toBe(true);
    expect(await answerMatches("今日もご安全")).toBe(false);
    expect(await answerMatches("ご安全に")).toBe(false);
  });

  it("opens one hint per click, and the next hint after two wrong answers", () => {
    expect(revealNextHint(0, 3)).toBe(1);
    expect(revealNextHint(3, 3)).toBe(3);
    expect(hintsAfterWrong(0, 1, 3)).toBe(0);
    expect(hintsAfterWrong(0, 2, 3)).toBe(1);
    expect(hintsAfterWrong(1, 2, 3)).toBe(2);
    expect(hintsAfterWrong(3, 2, 3)).toBe(3);
    expect(hintsAfterWrong(1, 3, 3)).toBe(1);
  });
});
