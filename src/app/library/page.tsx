"use client";

import { SectionLabel } from "@/components/app-shell";
import { PracticeControls } from "@/components/practice-item";
import { Button } from "@/components/ui/button";
import { LipSyncTab, VideosTab } from "@/components/video-library";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { listSessions, type Session } from "@/lib/db";
import { DRILLS, LEVEL_NAME, TWISTER_LESSONS, TWISTERS } from "@/lib/library";
import { useHashTab } from "@/lib/use-hash-tab";
import { useLive } from "@/lib/use-live";

const TABS = [
  ["pronunciation", "Pronunciation"],
  ["twisters", "Tongue twisters"],
  ["lip-sync", "Lip-sync"],
  ["videos", "Videos"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function LibraryPage() {
  const [tab, setTab] = useHashTab<Tab>(
    TABS.map(([t]) => t),
    "pronunciation",
  );
  const sessions = useLive(listSessions);
  const attemptsFor = (refId: string): Session[] =>
    (sessions ?? []).filter((s) => s.kind === "practice" && s.refId === refId);

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">Practice library</p>
        <h1 className="text-3xl font-semibold tracking-tight">Warm up your mouth</h1>
        <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">
          Short drills for clearer speech. Listen, say it yourself, record it, and compare. Practice recordings are kept
          separately from your daily sessions.
        </p>
      </header>

      <nav className="-mx-1 flex gap-1 overflow-x-auto border-b pb-2">
        {TABS.map(([value, label]) => (
          <Button key={value} size="sm" variant={tab === value ? "secondary" : "ghost"} onClick={() => setTab(value)}>
            {label}
          </Button>
        ))}
      </nav>

      {tab === "pronunciation" && (
        <section className="flex flex-col gap-8">
          {DRILLS.map((d) => (
            <article key={d.id} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">{d.title}</h2>
                <span className="text-muted-foreground font-mono text-xs">{d.focus}</span>
              </div>
              <p className="text-muted-foreground max-w-prose text-sm leading-relaxed">{d.how}</p>
              <ul className="flex flex-col gap-1 rounded-xl border p-4 text-base leading-relaxed">
                {d.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <PracticeControls
                refId={d.id}
                title={d.title}
                category="Pronunciation"
                text={d.lines.join(". ")}
                attempts={attemptsFor(d.id)}
              />
            </article>
          ))}
        </section>
      )}

      {tab === "twisters" && (
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <SectionLabel>Watch, then repeat</SectionLabel>
            <div className="grid gap-6 sm:grid-cols-2">
              {TWISTER_LESSONS.map((v) => (
                <div key={v.id} className="flex flex-col gap-2">
                  <YouTubeEmbed id={v.id} title={v.title} />
                  <div className="flex flex-col">
                    <span className="text-sm leading-snug">{v.title}</span>
                    <span className="text-muted-foreground text-xs">{v.channel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
          <SectionLabel>Start slowly. Speed comes after accuracy.</SectionLabel>
          <ul className="divide-y rounded-xl border">
            {TWISTERS.map((t) => (
              <li key={t.id} className="flex flex-col gap-2 px-4 py-4">
                <p className="text-lg leading-snug">{t.text}</p>
                <span className="text-muted-foreground text-xs">
                  {t.focus} · {LEVEL_NAME[t.level]}
                </span>
                {t.video && (
                  <div className="flex max-w-md flex-col gap-1">
                    <YouTubeEmbed id={t.video.id} title={t.video.title} />
                    <span className="text-muted-foreground text-xs">
                      {t.video.title} · {t.video.channel}
                    </span>
                  </div>
                )}
                <PracticeControls
                  refId={t.id}
                  title={t.text}
                  category="Tongue twister"
                  text={t.text}
                  attempts={attemptsFor(t.id)}
                />
              </li>
            ))}
          </ul>
          </div>
        </section>
      )}

      {tab === "lip-sync" && <LipSyncTab attemptsFor={attemptsFor} />}
      {tab === "videos" && <VideosTab />}
    </>
  );
}
