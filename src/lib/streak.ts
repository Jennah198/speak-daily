import { addDays, dayNumber, parseKey } from "./dates";
import type { Session } from "./db";

export type Stats = {
  current: number;
  longest: number;
  totalSessions: number;
  totalSeconds: number;
  daysPracticed: number;
  /** True when today already has a session, so the streak is safe for today. */
  doneToday: boolean;
  perDay: Map<string, { count: number; seconds: number }>;
};

/**
 * A day counts when at least one daily-topic session or daily check-in was saved on it.
 * Practice drills (tongue twisters and so on) don't count.
 * The current streak survives until the end of today: if you practised
 * yesterday but not yet today, it still shows, waiting for today's session.
 */
export function computeStats(sessions: Session[], today: string): Stats {
  const perDay = new Map<string, { count: number; seconds: number }>();
  let totalSeconds = 0;
  const topicSessions = sessions.filter((s) => s.kind !== "practice");
  for (const s of topicSessions) {
    const d = perDay.get(s.date) ?? { count: 0, seconds: 0 };
    d.count += 1;
    d.seconds += s.durationSec;
    perDay.set(s.date, d);
    totalSeconds += s.durationSec;
  }

  const doneToday = perDay.has(today);
  let current = 0;
  let cursor = doneToday ? today : addDays(today, -1);
  while (perDay.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const days = [...perDay.keys()].map(dayNumber).sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  return {
    current,
    longest,
    totalSessions: topicSessions.length,
    totalSeconds,
    daysPracticed: perDay.size,
    doneToday,
    perDay,
  };
}

export type HeatCell = { date: string; count: number; seconds: number; future: boolean };

/** About a year of days ending on the Saturday of this week, so columns are whole weeks. */
export function heatmapDays(perDay: Stats["perDay"], today: string, weeks = 53): HeatCell[] {
  const end = addDays(today, 6 - parseKey(today).getDay());
  const start = addDays(end, -(weeks * 7 - 1));
  const out: HeatCell[] = [];
  for (let d = start; dayNumber(d) <= dayNumber(end); d = addDays(d, 1)) {
    const v = perDay.get(d);
    out.push({ date: d, count: v?.count ?? 0, seconds: v?.seconds ?? 0, future: dayNumber(d) > dayNumber(today) });
  }
  return out;
}
