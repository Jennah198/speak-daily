"use client";

import { ArrowLeft, Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { MediaPlayer } from "@/components/media-player";
import { ReviewPanel } from "@/components/review-panel";
import { YouTubeUploadStatus } from "@/components/youtube-upload-status";
import { Button } from "@/components/ui/button";
import { formatDay, formatDuration } from "@/lib/dates";
import { deleteSession, getMedia, getSession } from "@/lib/db";
import { useLive } from "@/lib/use-live";

// Static export has no dynamic routes, so the session id travels in the query string.
export default function SessionPage() {
  return (
    <Suspense fallback={<div className="bg-muted h-40 animate-pulse rounded-xl" />}>
      <SessionView />
    </Suspense>
  );
}

function extension(mime: string) {
  if (mime.includes("mp4")) return mime.startsWith("audio") ? "m4a" : "mp4";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

function SessionView() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const session = useLive(async () => (await getSession(id)) ?? null, [id]);
  const media = useLive(async () => (await getMedia(id)) ?? null, [id]);
  const [confirming, setConfirming] = useState(false);

  if (session === undefined) return <div className="bg-muted h-40 animate-pulse rounded-xl" />;
  if (session === null)
    return (
      <div className="flex flex-col gap-3">
        <p>This session is not on this device. It may have been deleted.</p>
        <Link href="/progress" className="text-sm underline underline-offset-4">
          Back to progress
        </Link>
      </div>
    );

  function download() {
    if (!media || !session) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(media);
    a.download = `speak-daily-${session.date}-${session.refId}.${extension(session.mimeType)}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <>
      <Link href="/progress" className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm">
        <ArrowLeft className="size-4" /> Progress
      </Link>

      <header className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
          {formatDay(session.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })} ·{" "}
          {session.category}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{session.title}</h1>
        <p className="text-muted-foreground text-sm">{formatDuration(session.durationSec)} spoken</p>
        {session.prompts && session.prompts.length > 0 && (
          <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5 text-sm">
            {session.prompts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        )}
      </header>

      {media ? (
        <MediaPlayer blob={media} video={session.video} />
      ) : media === null ? (
        <p className="text-muted-foreground text-sm">The recording for this session is missing.</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={download} disabled={!media}>
          <Download /> Download
        </Button>
        {confirming ? (
          <>
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                await deleteSession(session.id);
                router.push("/progress");
              }}
            >
              Yes, delete it for good
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
            <Trash2 /> Delete
          </Button>
        )}
      </div>

      <YouTubeUploadStatus sessionId={session.id} showSetupHint />

      <ReviewPanel key={session.id} session={session} />
    </>
  );
}
