"use client";

import { Flame } from "lucide-react";

import { ActivityGraph } from "@/components/activity-graph";
import { SectionLabel } from "@/components/app-shell";
import { HistoryList } from "@/components/history-list";
import { listSessions } from "@/lib/db";
import { computeStats, heatmapDays } from "@/lib/streak";
import { useLive } from "@/lib/use-live";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

export default function ProgressPage() {
  const today = useToday();
  const sessions = useLive(listSessions);
  if (!today || !sessions) return <div className="bg-muted h-40 animate-pulse rounded-xl" />;

  const stats = computeStats(sessions, today);
  const minutes = Math.round(stats.totalSeconds / 60);

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">Progress</p>
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <Flame className={cn("size-8", stats.current > 0 ? "text-streak" : "text-muted-foreground")} />
          {stats.current} day{stats.current === 1 ? "" : "s"} in a row
        </h1>
        <p className="text-muted-foreground text-sm">
          {stats.doneToday
            ? "Today is done. See you tomorrow."
            : stats.current > 0
              ? "Record today's topic or check-in to keep your streak going."
              : "Record today's topic or check-in to start a streak."}
        </p>
      </header>

      <section className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {[
          ["Current streak", stats.current],
          ["Longest streak", stats.longest],
          ["Sessions", stats.totalSessions],
          ["Minutes spoken", minutes],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 border-t pt-3">
            <span className="text-muted-foreground text-xs">{label}</span>
            <span className="text-2xl font-semibold tabular-nums">{value}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Activity</SectionLabel>
        <ActivityGraph days={heatmapDays(stats.perDay, today)} today={today} />
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>History</SectionLabel>
        <HistoryList sessions={sessions} />
      </section>
    </>
  );
}
