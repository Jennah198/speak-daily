"use client";

import { Snail, Volume2 } from "lucide-react";
import { useState } from "react";

import { MediaPlayer } from "@/components/media-player";
import { Recorder, type Recording } from "@/components/recorder";
import { Button } from "@/components/ui/button";
import { dateKey } from "@/lib/dates";
import { getMedia, newId, saveSession, type Session } from "@/lib/db";
import { speak } from "@/lib/speech";
import { useLive } from "@/lib/use-live";

/** Listen, then record yourself saying it, then compare. Audio only, to keep drills light. */
export function PracticeControls({
  refId,
  title,
  category,
  text,
  attempts,
}: {
  refId: string;
  title: string;
  category: string;
  text: string;
  /** This item's saved practice recordings, newest first. */
  attempts: Session[];
}) {
  const [open, setOpen] = useState(false);
  const latest = attempts[0];
  const latestBlob = useLive(async () => (latest ? ((await getMedia(latest.id)) ?? null) : null), [latest?.id]);

  async function save(rec: Recording) {
    await saveSession(
      {
        id: newId(),
        kind: "practice",
        date: dateKey(),
        createdAt: Date.now(),
        refId,
        title,
        category,
        durationSec: Math.max(1, Math.round(rec.durationSec)),
        mimeType: rec.mimeType,
        video: rec.video,
        transcript: "",
        notes: "",
        corrections: [],
      },
      rec.blob,
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1">
        <Button variant="ghost" size="sm" onClick={() => speak(text)}>
          <Volume2 /> Listen
        </Button>
        <Button variant="ghost" size="sm" onClick={() => speak(text, 0.6)}>
          <Snail /> Slowly
        </Button>
        <Button variant={open ? "secondary" : "ghost"} size="sm" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Record yourself"}
          {attempts.length > 0 && <span className="text-muted-foreground ml-1 tabular-nums">({attempts.length})</span>}
        </Button>
      </div>
      {open && (
        <div className="flex flex-col gap-3 border-l-2 pl-3">
          <Recorder draftKey={`practice-${refId}`} video={false} onSave={save} saveLabel="Keep this take" compact />
          {latestBlob && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-xs">Your last saved take</span>
              <MediaPlayer blob={latestBlob} video={latest.video} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
