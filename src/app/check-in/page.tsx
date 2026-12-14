"use client";

import { ArrowRight, Check, Shuffle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SectionLabel } from "@/components/app-shell";
import { Recorder, type Recording } from "@/components/recorder";
import { Button } from "@/components/ui/button";
import { YouTubeUploadStatus } from "@/components/youtube-upload-status";
import { checkinForDate, readCheckinSkip, writeCheckinSkip } from "@/lib/checkin";
import { formatDay, formatDuration } from "@/lib/dates";
import { listSessions, newId, saveSession } from "@/lib/db";
import { useSettings } from "@/lib/settings";
import { useCaptions } from "@/lib/use-captions";
import { useLive } from "@/lib/use-live";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { autoUploadAfterSave } from "@/lib/youtube-upload";

export default function CheckinPage() {
  const today = useToday();
  if (!today) return <div className="bg-muted h-40 animate-pulse rounded-xl" />;
  return <Checkin key={today} today={today} />;
}

function Checkin({ today }: { today: string }) {
  const settings = useSettings();
  const [skip, setSkip] = useState(() => readCheckinSkip(today));
  const [step, setStep] = useState(0);
  const [savedId, setSavedId] = useState<string | null>(null);
  const captions = useCaptions(settings.transcribe);

  const set = checkinForDate(today, skip);
  const questions = [{ group: "Today", prompt: set.opener }, ...set.questions];

  const todays = useLive(
    async () => (await listSessions()).filter((s) => s.date === today && s.kind === "checkin"),
    [today],
  );

  async function save(rec: Recording) {
    const id = newId();
    await saveSession(
      {
        id,
        kind: "checkin",
        date: today,
        createdAt: Date.now(),
        refId: `checkin-${today}-${skip}`,
        title: questions.map((q) => q.prompt).join(" · "),
        category: "Daily check-in",
        durationSec: Math.max(1, Math.round(rec.durationSec)),
        mimeType: rec.mimeType,
        video: rec.video,
        transcript: captions.text,
        notes: "",
        corrections: [],
        prompts: questions.map((q) => q.prompt),
      },
      rec.blob,
    );
    captions.reset();
    setSavedId(id);
    autoUploadAfterSave(id, rec.video);
  }

  return (
    <>
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
            {formatDay(today, { weekday: "long", month: "short", day: "numeric" })} · Daily check-in
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              writeCheckinSkip(today, skip + 1);
              setSkip(skip + 1);
              setStep(0);
            }}
          >
            <Shuffle /> New questions
          </Button>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Talk to me about your day.</h1>
        <p className="text-muted-foreground max-w-prose leading-relaxed">
          Three easy questions, like a friend would ask. No right answers and no debate: just talk. Answer them one
          after another in a single recording, and press <span className="text-foreground">Next question</span> as you
          go.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <ol className="flex flex-col gap-2">
          {questions.map((q, i) => (
            <li
              key={q.prompt}
              className={cn(
                "flex flex-col gap-0.5 rounded-xl border px-4 py-3 transition-colors",
                i === step ? "border-foreground/40 bg-muted/50" : "opacity-60",
              )}
            >
              <span className="text-muted-foreground font-mono text-xs">
                {i + 1} · {q.group}
              </span>
              <span className={cn("leading-snug", i === step ? "text-xl font-medium" : "text-base")}>{q.prompt}</span>
            </li>
          ))}
        </ol>
        <div className="flex gap-2">
          {step < questions.length - 1 ? (
            <Button variant="outline" size="sm" onClick={() => setStep(step + 1)}>
              Next question <ArrowRight />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setStep(0)}>
              Back to the first question
            </Button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4 border-t pt-6">
        <SectionLabel>Record your check-in</SectionLabel>
        <Recorder
          draftKey={`checkin-${today}`}
          video={settings.mode === "video"}
          targetSeconds={settings.targetMinutes * 60}
          onSave={save}
          saveLabel="Save check-in"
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
          <div className="flex flex-col gap-2 text-sm">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-streak flex items-center gap-2">
                <Check className="size-4" /> Saved. Today counts toward your streak.
              </span>
              <Link href={`/session?id=${savedId}`} className="underline underline-offset-4">
                Watch it back and check your English
              </Link>
            </p>
            <YouTubeUploadStatus sessionId={savedId} />
          </div>
        )}
      </section>

      {todays && todays.length > 0 && (
        <section className="flex flex-col gap-3 border-t pt-6">
          <SectionLabel>Today&apos;s check-ins</SectionLabel>
          <ul className="divide-y rounded-xl border">
            {todays.map((s) => (
              <li key={s.id}>
                <Link href={`/session?id=${s.id}`} className="hover:bg-muted/50 flex items-center gap-3 px-3 py-2.5 text-sm">
                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                    {new Date(s.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.prompts?.[0] ?? s.title}</span>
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
