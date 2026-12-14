"use client";

import { ExternalLink, Upload } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/db";
import { connectYouTube, preloadGoogle, useYouTubeAuth } from "@/lib/google-auth";
import { useSettings } from "@/lib/settings";
import { useLive } from "@/lib/use-live";
import { uploadSession, useUploadState, type Privacy } from "@/lib/youtube-upload";

const PRIVACY_LABEL: Record<Privacy, string> = { public: "Public", unlisted: "Unlisted", private: "Private" };

/**
 * Shows where a recording stands with YouTube: uploaded (with a link), uploading
 * (with progress), or a button to upload it. Renders nothing for audio-only
 * recordings, and only a pointer to Settings when upload is not set up.
 */
export function YouTubeUploadStatus({ sessionId, showSetupHint = false }: { sessionId: string; showSetupHint?: boolean }) {
  const settings = useSettings();
  const auth = useYouTubeAuth();
  const state = useUploadState(sessionId);
  const session = useLive(async () => (await getSession(sessionId)) ?? null, [sessionId]);
  const [privacy, setPrivacy] = useState<Privacy>(settings.youtubePrivacy);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (auth.configured) preloadGoogle().catch(() => {});
  }, [auth.configured]);

  if (!session || !session.video) return null;

  if (session.youtubeId) {
    return (
      <a
        href={`https://www.youtube.com/watch?v=${session.youtubeId}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-1.5 text-sm underline underline-offset-4"
      >
        On your YouTube channel ({PRIVACY_LABEL[session.youtubePrivacy ?? "public"].toLowerCase()}) <ExternalLink className="size-3.5" />
      </a>
    );
  }

  if (!auth.configured) {
    return showSetupHint ? (
      <p className="text-muted-foreground text-sm">
        Want this on your YouTube channel?{" "}
        <Link href="/settings#youtube" className="text-foreground underline underline-offset-4">
          Set up YouTube upload
        </Link>
        .
      </p>
    ) : null;
  }

  if (state?.status === "uploading") {
    const pct = Math.round(state.progress * 100);
    return (
      <div className="flex flex-col gap-1.5 text-sm">
        <span className="text-muted-foreground">Uploading to YouTube… {pct}%</span>
        <div className="bg-muted h-1.5 w-full max-w-sm overflow-hidden rounded-full">
          <div className="bg-streak h-full transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  async function upload() {
    setError(null);
    try {
      // Sign in first if needed. This must happen straight from the click, or the popup is blocked.
      if (!auth.connected) await connectYouTube();
      await uploadSession(sessionId, privacy);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
  }

  const message =
    error ??
    (state?.status === "error"
      ? state.error
      : state?.status === "needs-auth"
        ? "Sign in to YouTube to upload this recording."
        : null);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={upload}>
          <Upload /> {state?.status === "error" ? "Try the upload again" : "Upload to YouTube"}
        </Button>
        <select
          value={privacy}
          onChange={(e) => setPrivacy(e.target.value as Privacy)}
          aria-label="YouTube visibility"
          className="border-input dark:bg-input/30 h-8 rounded-lg border bg-transparent px-2 text-sm"
        >
          {(Object.keys(PRIVACY_LABEL) as Privacy[]).map((p) => (
            <option key={p} value={p}>
              {PRIVACY_LABEL[p]}
            </option>
          ))}
        </select>
      </div>
      {message && <p className={state?.status === "needs-auth" && !error ? "text-muted-foreground text-sm" : "text-destructive text-sm"}>{message}</p>}
    </div>
  );
}
