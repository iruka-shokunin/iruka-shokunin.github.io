import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ANALYTICS_LINKS } from "../components/ViewCounter.tsx";
import {
  NOCOUNT_KEY,
  SESSION_KEY,
  VISITED_KEY,
  fetchStats,
  hitUrl,
  noteSecretTap,
  recordVisit,
  setSkipCount,
  statsUrl,
  type KeyValueStore,
} from "./views.ts";

function memory(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const ENDPOINT =
  "https://script.google.com/macros/s/AKfycbyn8lGoGEXaTMUyRw2dewP-IPWZJoIxuj7hvr-WF_fl1JhaoT3-Ng3WQQaT5ujPuasv/exec";

describe("view counter", () => {
  it("counts a first visit once, then later visits as returning", async () => {
    const local = memory();
    const session = memory();
    const calls: unknown[][] = [];
    const fetchImpl = async (...args: unknown[]) => {
      calls.push(args);
      return new Response("ok");
    };

    recordVisit(fetchImpl, local, session);
    recordVisit(fetchImpl, local, session);
    expect(calls).toEqual([[`${ENDPOINT}?action=hit&new=1`]]);
    expect(local.getItem(VISITED_KEY)).toBe("1");
    expect(session.getItem(SESSION_KEY)).toBe("1");

    const later = memory();
    recordVisit(fetchImpl, local, later);
    expect(calls[1]).toEqual([`${ENDPOINT}?action=hit&new=0`]);
    expect(later.getItem(SESSION_KEY)).toBe("1");
  });

  it("does not count when this device is excluded, and stays quiet on failure", () => {
    const local = memory();
    const session = memory();
    setSkipCount(true, local);
    let called = false;
    recordVisit(
      () => {
        called = true;
        return Promise.resolve();
      },
      local,
      session,
    );
    expect(called).toBe(false);
    expect(local.getItem(NOCOUNT_KEY)).toBe("1");
    setSkipCount(false, local);
    expect(local.getItem(NOCOUNT_KEY)).toBeNull();

    expect(() =>
      recordVisit(
        () => {
          throw new Error("offline");
        },
        memory(),
        memory(),
      ),
    ).not.toThrow();
  });

  it("does not send a second hit in the same session", () => {
    const local = memory();
    const session = memory();
    let calls = 0;
    const fetchImpl = () => {
      calls += 1;
      return Promise.resolve();
    };
    recordVisit(fetchImpl, local, session);
    recordVisit(fetchImpl, local, session);
    expect(calls).toBe(1);
    expect(hitUrl(true)).toBe(`${ENDPOINT}?action=hit&new=1`);
    expect(statsUrl()).toBe(`${ENDPOINT}?action=stats`);
  });

  it("opens after five taps inside three seconds", () => {
    let times: number[] = [];
    const start = 1_000;
    for (let index = 0; index < 4; index += 1) {
      const step = noteSecretTap(times, start + index * 400);
      expect(step.opened).toBe(false);
      times = step.times;
    }
    expect(noteSecretTap(times, start + 1600).opened).toBe(true);
    expect(noteSecretTap(times, start + 5000).opened).toBe(false);
  });

  it("reads stats JSON and ignores an HTML error page", async () => {
    const stats = await fetchStats(async () => {
      return new Response(
        JSON.stringify({ ok: true, total: 12, today: 2, month: 5, visitors: 4, date: "2026-11-27" }),
        { status: 200 },
      );
    });
    expect(stats).toEqual({
      ok: true,
      total: 12,
      today: 2,
      month: 5,
      visitors: 4,
      date: "2026-11-27",
    });

    await expect(fetchStats(async () => new Response("<html>error</html>", { status: 200 }))).rejects.toThrow(
      "stats-not-json",
    );
    await expect(
      fetchStats(async () => new Response(JSON.stringify({ ok: false }), { status: 200 })),
    ).rejects.toThrow("stats-not-ok");
  });

  it("keeps the analytics shortcuts as links, not fetched numbers", () => {
    const html = ANALYTICS_LINKS.map((item) =>
      renderToStaticMarkup(
        createElement(
          "a",
          { href: item.href, target: "_blank", rel: "noopener noreferrer" },
          item.label,
        ),
      ),
    ).join("");
    expect(ANALYTICS_LINKS.map((item) => item.label)).toEqual([
      "いま見ている人",
      "どこの地域から",
      "どこから来たか",
      "まとめ",
    ]);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("/realtime/overview");
    expect(html).toContain("user-demographics-detail");
    expect(html).toContain("lifecycle-traffic-acquisition-v2");
    expect(html).toContain("/reports/intelligenthome");
  });
});
