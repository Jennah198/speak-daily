import { dayNumber } from "./dates";
import { TOPICS, type Topic } from "./topics";

/** Small seeded PRNG so every browser shuffles the bank the same way. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The bank in a fixed shuffled order. Walking it one step a day means no topic
 * repeats until every topic has come up once, and the same date always gives
 * the same topic, so you can come back later and keep practising it.
 */
const ORDER: Topic[] = (() => {
  const list = [...TOPICS];
  const rand = mulberry32(20261211);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
})();

/** `skip` moves along the order when you ask for a different topic today. */
export function topicForDate(key: string, skip = 0): Topic {
  const n = ORDER.length;
  return ORDER[(((dayNumber(key) + skip * 7) % n) + n) % n];
}

const SKIP_KEY = "topic-skip";

/** How many times "different topic" was pressed today. Resets with the date. */
export function readSkip(key: string): number {
  try {
    const saved = JSON.parse(localStorage.getItem(SKIP_KEY) ?? "null") as { date: string; skip: number } | null;
    return saved?.date === key ? saved.skip : 0;
  } catch {
    return 0;
  }
}

export function writeSkip(key: string, skip: number) {
  try {
    localStorage.setItem(SKIP_KEY, JSON.stringify({ date: key, skip }));
  } catch {}
}
