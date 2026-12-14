"use client";

import { Mic, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatDay, formatDuration } from "@/lib/dates";
import type { Session } from "@/lib/db";

const PAGE = 20;

export function HistoryList({ sessions }: { sessions: Session[] }) {
  const [shown, setShown] = useState(PAGE);
  const [filter, setFilter] = useState<"topic" | "checkin" | "practice">("topic");
  const list = sessions.filter((s) => s.kind === filter);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1 text-sm">
        {(
          [
            ["topic", "Daily topics"],
            ["checkin", "Check-ins"],
            ["practice", "Practice drills"],
          ] as const
        ).map(([value, label]) => (
          <Button key={value} size="sm" variant={filter === value ? "secondary" : "ghost"} onClick={() => setFilter(value)}>
            {label}
          </Button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {filter === "topic"
            ? "No sessions yet. Your first one is on the Today page."
            : filter === "checkin"
              ? "No check-ins yet. Answer today's questions on the Check-in page."
              : "No practice recordings yet."}
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {list.slice(0, shown).map((s) => (
            <li key={s.id}>
              <Link href={`/session?id=${s.id}`} className="hover:bg-muted/50 flex items-start gap-3 px-3 py-3">
                <span className="text-muted-foreground mt-0.5">
                  {s.video ? <Video className="size-4" /> : <Mic className="size-4" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm leading-snug">{s.title}</span>
                  <span className="text-muted-foreground text-xs">
                    {formatDay(s.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })} · {s.category}
                  </span>
                </span>
                <span className="text-muted-foreground font-mono text-xs tabular-nums">{formatDuration(s.durationSec)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => setShown(shown + PAGE)}>
          Show more
        </Button>
      )}
    </div>
  );
}
