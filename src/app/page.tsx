"use client";

import { useState } from "react";

import { TopicCard } from "@/components/topic-card";
import { readSkip, topicForDate, writeSkip } from "@/lib/daily";
import { formatDay } from "@/lib/dates";
import { useToday } from "@/lib/use-today";

export default function HomePage() {
  const today = useToday();
  if (!today) return <div className="bg-muted h-40 animate-pulse rounded-xl" />;
  return <Today key={today} today={today} />;
}

function Today({ today }: { today: string }) {
  const [skip, setSkip] = useState(() => readSkip(today));
  const topic = topicForDate(today, skip);

  return (
    <>
      <TopicCard
        topic={topic}
        dateLabel={formatDay(today, { weekday: "long", month: "short", day: "numeric" })}
        onSkip={() => {
          writeSkip(today, skip + 1);
          setSkip(skip + 1);
        }}
      />
      <section className="border-t pt-6 text-sm leading-relaxed">
        <p className="text-muted-foreground">
          Take a minute to think. What do you believe, and why? What would someone who disagrees say?
        </p>
      </section>
    </>
  );
}
