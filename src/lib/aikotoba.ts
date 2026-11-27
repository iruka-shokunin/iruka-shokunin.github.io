/** Channel already linked from the footer and the works list. */
export const YOUTUBE_CHANNEL = "https://www.youtube.com/@IrukaJazzLounge";

export const QUIZ_STORAGE_KEY = "iruka-shop-quiz";

/** SHA-256 of the accepted phrases after {@link normalizeAnswer}. The phrases themselves stay out of this file. */
const ANSWER_SHA256 = new Set([
  "adfc76e37a9cc78d43832018b2cf3b8f43d8968971f8c951b727b2cdc7d98d9e",
  "49a713213d3e0d37f179166b84d509403b6cdc029f104de0f538fd47bb123bf2",
  "6912e03fbcdff5f6f8fc345aeef6a5d515764053c9461c67cf7594efb05404e0",
]);

export function normalizeAnswer(input: string): string {
  return input.trim().replace(/[\s、。！!]/gu, "");
}

export async function answerMatches(input: string): Promise<boolean> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizeAnswer(input)));
  const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return ANSWER_SHA256.has(hex);
}

/** One more hint becomes visible. Clicks and the second wrong answer both use this. */
export function revealNextHint(shown: number, total: number): number {
  return Math.min(total, shown + 1);
}

/** After two wrong answers, open the next hint that is still hidden. */
export function hintsAfterWrong(shown: number, wrongs: number, total: number): number {
  if (wrongs === 2) return revealNextHint(shown, total);
  return shown;
}
