import { contactConfig } from "../contact-config.ts";

export const VISITED_KEY = "iruka_visited";
export const NOCOUNT_KEY = "iruka_nocount";
export const SESSION_KEY = "iruka_counted";

const TAP_LIMIT = 5;
const TAP_WINDOW_MS = 3000;

export type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type ViewStats = {
  ok: boolean;
  total: number;
  today: number;
  month: number;
  visitors: number;
  date?: string;
};

function endpointUrl() {
  return new URL(contactConfig.endpoint);
}

export function hitUrl(isNew: boolean) {
  const url = endpointUrl();
  url.searchParams.set("action", "hit");
  url.searchParams.set("new", isNew ? "1" : "0");
  return url.toString();
}

export function statsUrl() {
  const url = endpointUrl();
  url.searchParams.set("action", "stats");
  return url.toString();
}

export function isSkipCount(storage: KeyValueStore) {
  return storage.getItem(NOCOUNT_KEY) === "1";
}

export function setSkipCount(skip: boolean, storage: KeyValueStore) {
  if (skip) storage.setItem(NOCOUNT_KEY, "1");
  else storage.removeItem(NOCOUNT_KEY);
}

export function noteSecretTap(previous: number[], now: number) {
  const recent = previous.filter((time) => now - time <= TAP_WINDOW_MS);
  recent.push(now);
  const opened = recent.length >= TAP_LIMIT;
  return { times: opened ? [] : recent, opened };
}

/** One GET per browser session. Failures stay silent. */
export function recordVisit(
  fetchImpl: (url: string) => Promise<unknown> = fetch,
  storage: KeyValueStore = localStorage,
  session: KeyValueStore = sessionStorage,
) {
  try {
    if (isSkipCount(storage)) return;
    if (session.getItem(SESSION_KEY) === "1") return;
    const isNew = storage.getItem(VISITED_KEY) !== "1";
    session.setItem(SESSION_KEY, "1");
    if (isNew) storage.setItem(VISITED_KEY, "1");
    void Promise.resolve(fetchImpl(hitUrl(isNew))).catch(() => {});
  } catch {
    /* Private mode or a blocked request must not affect the page. */
  }
}

export async function fetchStats(
  fetchImpl: (url: string) => Promise<Response> = fetch,
): Promise<ViewStats> {
  const response = await fetchImpl(statsUrl());
  const text = await response.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("stats-not-json");
  }
  if (!data || typeof data !== "object") throw new Error("stats-not-json");
  const row = data as Record<string, unknown>;
  if (row.ok === false) throw new Error("stats-not-ok");
  const num = (key: string) => {
    const value = row[key];
    return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
  };
  const today = num("today");
  const month = num("month");
  const total = num("total");
  const visitors = num("visitors");
  if ([today, month, total, visitors].some((value) => Number.isNaN(value))) {
    throw new Error("stats-not-json");
  }
  return {
    ok: row.ok === true,
    today,
    month,
    total,
    visitors,
    date: typeof row.date === "string" ? row.date : undefined,
  };
}
