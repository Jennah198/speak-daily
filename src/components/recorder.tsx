"use client";

import { Camera, Circle, Mic, Pause, Play, RotateCcw, Save, Square, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { MediaPlayer } from "@/components/media-player";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/dates";
import { appendDraftChunk, clearDraft, loadDraft, updateDraftMeta } from "@/lib/db";
import { cn } from "@/lib/utils";

export type Recording = { blob: Blob; durationSec: number; mimeType: string; video: boolean };

type Phase =
  | { name: "idle" }
  | { name: "recovered"; recording: Recording }
  | { name: "preview" }
  | { name: "recording" }
  | { name: "paused" }
  | { name: "review"; recording: Recording }
  | { name: "saving"; recording: Recording };

const VIDEO_TYPES = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
const AUDIO_TYPES = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/webm", "audio/mp4"];

function pickType(video: boolean) {
  if (typeof MediaRecorder === "undefined") return "";
  return (video ? VIDEO_TYPES : AUDIO_TYPES).find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

function describeError(e: unknown, video: boolean) {
  if (e instanceof DOMException) {
    if (e.name === "NotAllowedError")
      return `${video ? "Camera and microphone" : "Microphone"} access was blocked. Allow it in your browser's site settings and try again.`;
    if (e.name === "NotFoundError") return video ? "No camera or microphone was found." : "No microphone was found.";
    if (e.name === "NotReadableError") return "Another app is using the camera or microphone.";
  }
  if (typeof MediaRecorder === "undefined") return "This browser cannot record. Try a recent Chrome, Firefox, Edge or Safari.";
  return "Could not start recording.";
}

export function Recorder({
  draftKey,
  video,
  targetSeconds,
  onSave,
  onStart,
  onStop,
  saveLabel = "Save session",
  compact = false,
}: {
  /** Unfinished recordings are kept under this key until saved or deleted. */
  draftKey: string;
  video: boolean;
  targetSeconds?: number;
  onSave: (recording: Recording) => Promise<void>;
  /** Called when recording starts / stops, e.g. to run live captions alongside. */
  onStart?: () => void;
  onStop?: () => void;
  saveLabel?: string;
  compact?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const previewRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const indexRef = useRef(0);
  const elapsedRef = useRef(0);
  const tickRef = useRef<{ startedAt: number; base: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Offer a recording left over from a crash, reload or closed tab.
  useEffect(() => {
    let cancelled = false;
    loadDraft(draftKey)
      .then((d) => {
        if (!cancelled && d && d.blob.size > 0)
          setPhase({
            name: "recovered",
            recording: { blob: d.blob, durationSec: d.meta.elapsedMs / 1000, mimeType: d.meta.mimeType, video: d.meta.video },
          });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [draftKey]);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recorderRef.current?.state !== "inactive") recorderRef.current?.stop();
      releaseStream();
    },
    [releaseStream],
  );

  // Attach the live stream whenever the preview element is on screen.
  useEffect(() => {
    if (previewRef.current && streamRef.current && previewRef.current.srcObject !== streamRef.current) {
      previewRef.current.srcObject = streamRef.current;
    }
  });

  const currentElapsed = () =>
    tickRef.current ? tickRef.current.base + (Date.now() - tickRef.current.startedAt) : elapsedRef.current;

  function startTimer() {
    tickRef.current = { startedAt: Date.now(), base: elapsedRef.current };
    timerRef.current = setInterval(() => setElapsedMs(currentElapsed()), 250);
  }

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    elapsedRef.current = currentElapsed();
    tickRef.current = null;
    setElapsedMs(elapsedRef.current);
  }

  async function openDevices() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: video ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      });
      streamRef.current = stream;
      return true;
    } catch (e) {
      setError(describeError(e, video));
      return false;
    }
  }

  async function turnOn() {
    if (await openDevices()) setPhase({ name: "preview" });
  }

  async function start() {
    setError(null);
    if (!streamRef.current && !(await openDevices())) return;
    const stream = streamRef.current!;
    try {
      await clearDraft(draftKey).catch(() => {});
      const type = pickType(video);
      const rec = new MediaRecorder(stream, {
        ...(type ? { mimeType: type } : {}),
        audioBitsPerSecond: 64_000,
        ...(video ? { videoBitsPerSecond: 1_000_000 } : {}),
      });
      const actualType = rec.mimeType || type || (video ? "video/webm" : "audio/webm");
      chunksRef.current = [];
      indexRef.current = 0;
      elapsedRef.current = 0;
      setElapsedMs(0);

      rec.ondataavailable = (e) => {
        if (e.data.size === 0) return;
        chunksRef.current.push(e.data);
        appendDraftChunk(draftKey, indexRef.current++, e.data, {
          mimeType: actualType,
          elapsedMs: currentElapsed(),
          video,
        }).catch(() => {});
      };
      rec.onstop = () => {
        releaseStream();
        const blob = new Blob(chunksRef.current, { type: actualType });
        updateDraftMeta(draftKey, { mimeType: actualType, elapsedMs: elapsedRef.current, video }).catch(() => {});
        setPhase({
          name: "review",
          recording: { blob, durationSec: elapsedRef.current / 1000, mimeType: actualType, video },
        });
      };

      recorderRef.current = rec;
      rec.start(1000); // a chunk every second, each written to IndexedDB as it arrives
      startTimer();
      setPhase({ name: "recording" });
      onStart?.();
    } catch (e) {
      setError(describeError(e, video));
    }
  }

  function pause() {
    recorderRef.current?.pause();
    stopTimer();
    onStop?.();
    setPhase({ name: "paused" });
  }

  function resume() {
    recorderRef.current?.resume();
    startTimer();
    onStart?.();
    setPhase({ name: "recording" });
  }

  function stop() {
    stopTimer();
    onStop?.();
    recorderRef.current?.stop();
  }

  async function discard() {
    await clearDraft(draftKey).catch(() => {});
    releaseStream();
    elapsedRef.current = 0;
    setElapsedMs(0);
    setPhase({ name: "idle" });
  }

  async function save() {
    if (phase.name !== "review" && phase.name !== "recovered") return;
    const { recording } = phase;
    setError(null);
    setPhase({ name: "saving", recording });
    try {
      await onSave(recording);
      await clearDraft(draftKey).catch(() => {});
      elapsedRef.current = 0;
      setElapsedMs(0);
      setPhase({ name: "idle" });
    } catch (e) {
      console.error(e);
      setError(
        "Could not save the recording. Your browser may be out of storage space: delete old recordings in Progress or Settings and try again.",
      );
      setPhase({ name: "review", recording });
    }
  }

  const live = phase.name === "preview" || phase.name === "recording" || phase.name === "paused";
  const target = targetSeconds ? targetSeconds * 1000 : 0;
  const reached = target > 0 && elapsedMs >= target;

  return (
    <div className="flex flex-col gap-3">
      {phase.name === "recovered" && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p>
            You have an unsaved recording ({formatDuration(phase.recording.durationSec)}) from earlier on this device.
          </p>
          <div className="mt-3">
            <MediaPlayer blob={phase.recording.blob} video={phase.recording.video} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={save}>
              <Save /> {saveLabel}
            </Button>
            <Button size="sm" variant="ghost" onClick={discard}>
              <Trash2 /> Delete it
            </Button>
          </div>
        </div>
      )}

      {video && live && (
        <div className="relative">
          <video
            ref={previewRef}
            autoPlay
            playsInline
            muted
            className="bg-muted aspect-video w-full -scale-x-100 rounded-xl object-cover"
          />
          {phase.name !== "preview" && (
            <span className="absolute top-3 left-3 flex items-center gap-2 rounded-md bg-black/60 px-2 py-1 font-mono text-sm text-white tabular-nums">
              <span
                className={cn(
                  "inline-block size-2 rounded-full",
                  phase.name === "recording" ? "animate-pulse bg-red-500" : "bg-white/60",
                )}
              />
              {formatDuration(elapsedMs / 1000)}
            </span>
          )}
        </div>
      )}

      {phase.name === "idle" && (
        <div className="flex flex-wrap gap-2">
          {video ? (
            <Button size={compact ? "sm" : "lg"} onClick={turnOn}>
              <Camera /> Turn on camera
            </Button>
          ) : (
            <Button size={compact ? "sm" : "lg"} onClick={start} variant={compact ? "outline" : "default"}>
              <Mic /> Start recording
            </Button>
          )}
        </div>
      )}

      {phase.name === "preview" && (
        <div className="flex flex-wrap items-center gap-2">
          <Button size={compact ? "sm" : "lg"} onClick={start}>
            <Circle className="fill-red-500 text-red-500" /> Start recording
          </Button>
          <Button
            size={compact ? "sm" : "lg"}
            variant="ghost"
            onClick={() => {
              releaseStream();
              setPhase({ name: "idle" });
            }}
          >
            Turn off
          </Button>
        </div>
      )}

      {(phase.name === "recording" || phase.name === "paused") && (
        <div className="flex flex-wrap items-center gap-2">
          {!video && (
            <span className="mr-2 flex items-center gap-2 font-mono text-lg tabular-nums">
              <span
                className={cn(
                  "inline-block size-2.5 rounded-full",
                  phase.name === "recording" ? "animate-pulse bg-red-500" : "bg-muted-foreground",
                )}
              />
              {formatDuration(elapsedMs / 1000)}
            </span>
          )}
          {phase.name === "recording" ? (
            <Button variant="outline" onClick={pause}>
              <Pause /> Pause
            </Button>
          ) : (
            <Button variant="outline" onClick={resume}>
              <Play /> Resume
            </Button>
          )}
          <Button onClick={stop}>
            <Square /> Stop
          </Button>
          {target > 0 && (
            <span className={cn("text-sm", reached ? "text-streak" : "text-muted-foreground")}>
              {reached ? "Target reached. Keep going if you have more to say." : `Aim for ${formatDuration(target / 1000)}`}
            </span>
          )}
        </div>
      )}

      {(phase.name === "review" || phase.name === "saving") && (
        <div className="flex flex-col gap-3">
          <MediaPlayer blob={phase.recording.blob} video={phase.recording.video} />
          <p className="text-muted-foreground text-sm">
            {formatDuration(phase.recording.durationSec)} recorded. Watch it back before you save.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={phase.name === "saving"}>
              <Save /> {phase.name === "saving" ? "Saving…" : saveLabel}
            </Button>
            <Button variant="ghost" onClick={discard} disabled={phase.name === "saving"}>
              <RotateCcw /> Delete and record again
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  );
}
