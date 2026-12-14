"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Recorder, type Recording } from "@/components/recorder";
import { TopicCard } from "@/components/topic-card";
import { TopicHelp } from "@/components/topic-help";
import { YouTubeUploadStatus } from "@/components/youtube-upload-status";
import { readSkip, topicForDate, writeSkip } from "@/lib/daily";
import { formatDay, formatDuration } from "@/lib/dates";
import { listSessions, newId, saveSession } from "@/lib/db";
import { useSettings } from "@/lib/settings";
import { useCaptions } from "@/lib/use-captions";
import { useLive } from "@/lib/use-live";
import { useToday } from "@/lib/use-today";
import { autoUploadAfterSave } from "@/lib/youtube-upload";

export default function HomePage() {
  const today = useToday();
  if (!today) return <div className="bg-muted h-40 animate-pulse rounded-xl" />;
  return <Today key={today} today={today} />;
}

function Today({ today }: { today: string }) {
  const settings = useSettings();
  const [skip, setSkip] = useState(() => readSkip(today));
  const [savedId, setSavedId] = useState<string | null>(null);
  const captions = useCaptions(settings.transcribe);
  const topic = topicForDate(today, skip);

  const todays = useLive(async () => (await listSessions()).filter((s) => s.date === today && s.kind === "topic"), [today]);

  async function save(rec: Recording) {
    const id = newId();
    await saveSession(
      {
        id,
        kind: "topic",
        date: today,
        createdAt: Date.now(),
        refId: topic.id,
        title: topic.question,
        category: topic.category,
        durationSec: Math.max(1, Math.round(rec.durationSec)),
        mimeType: rec.mimeType,
        video: rec.video,
        transcript: captions.text,
        notes: "",
        corrections: [],
      },
      rec.blob,
    );
    captions.reset();
    setSavedId(id);
    autoUploadAfterSave(id, rec.video);
  }

  return (
    <>
      <TopicCard
        key={topic.id}
        topic={topic}
        dateLabel={formatDay(today, { weekday: "long", month: "short", day: "numeric" })}
        onSkip={() => {
          writeSkip(today, skip + 1);
          setSkip(skip + 1);
        }}
      />
      <TopicHelp category={topic.category} />

      <section className="flex flex-col gap-4 border-t pt-6">
        <SectionLabel>Speak</SectionLabel>
        <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
          Take a minute to think first. What do you believe, and why? Give an example from your own life, then answer
          the strongest argument against you.
        </p>
        <Recorder
          draftKey={`topic-${today}`}
          video={settings.mode === "video"}
          targetSeconds={settings.targetMinutes * 60}
          onSave={save}
          onStart={() => {
            setSavedId(null);
            captions.start();
          }}
          onStop={captions.stop}
        />
        {captions.active && (captions.text || captions.interim) && (
          <p className="text-muted-foreground max-h-32 overflow-y-auto rounded-lg border p-3 text-sm leading-relaxed">
            {captions.text} <span className="opacity-60">{captions.interim}</span>
          </p>
        )}
        {savedId && (
          <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-streak flex items-center gap-2">
              <Check className="size-4" /> Saved. Today counts toward your streak.
            </span>
            <Link href={`/session?id=${savedId}`} className="underline underline-offset-4">
              Review it and check your English
            </Link>
          </p>
          <YouTubeUploadStatus sessionId={savedId} />
          </div>
        )}
      </section>

      {todays && todays.length > 0 && (
        <section className="flex flex-col gap-3 border-t pt-6">
          <SectionLabel>Today&apos;s sessions</SectionLabel>
          <ul className="divide-y rounded-xl border">
            {todays.map((s) => (
              <li key={s.id}>
                <Link href={`/session?id=${s.id}`} className="hover:bg-muted/50 flex items-center gap-3 px-3 py-2.5 text-sm">
                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                    {new Date(s.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.title}</span>
                  <span className="text-muted-foreground font-mono text-xs tabular-nums">{formatDuration(s.durationSec)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
