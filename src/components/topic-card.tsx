"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { WAYS_IN, type Topic } from "@/lib/topics";

export function TopicCard({ topic, dateLabel, onSkip }: { topic: Topic; dateLabel: string; onSkip?: () => void }) {
  const [showSides, setShowSides] = useState(false);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          {dateLabel} · {topic.category}
        </p>
        {onSkip ? (
          <Button variant="ghost" size="sm" onClick={onSkip} title="Pick a different topic for today">
            <Shuffle /> Different topic
          </Button>
        ) : null}
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{topic.question}</h1>
      <p className="text-muted-foreground max-w-prose leading-relaxed">{topic.intro}</p>

      {showSides && !topic.sides ? (
        <ol className="flex list-decimal flex-col gap-1.5 border-t pt-3 pl-5 text-sm leading-relaxed">
          {WAYS_IN.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ol>
      ) : showSides && topic.sides ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {topic.sides.map((side, i) => (
            <div key={i} className="flex flex-col gap-1 border-t pt-3 text-sm">
              <span className="text-muted-foreground font-mono text-xs">{i === 0 ? "One view" : "Another view"}</span>
              <span className="leading-relaxed">{side}</span>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <Button variant="outline" size="sm" onClick={() => setShowSides(true)}>
            {topic.sides ? "Stuck? Show two opposing views" : "Stuck? Show some ways in"}
          </Button>
        </div>
      )}
    </section>
  );
}
