"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Plays a recorded Blob. MediaRecorder's WebM files carry no duration, so
 * Chrome reports Infinity and the seek bar does not work until the browser
 * has scanned to the end once. Seeking far ahead and back forces that scan.
 */
export function MediaPlayer({ blob, video, className }: { blob: Blob; video: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);

  // The object URL is attached directly to the element and revoked when the blob changes.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const u = URL.createObjectURL(blob);
    el.src = u;
    return () => {
      el.removeAttribute("src");
      URL.revokeObjectURL(u);
    };
  }, [blob, video]);

  function fixDuration() {
    const el = ref.current;
    if (!el || Number.isFinite(el.duration)) return;
    const reset = () => {
      el.removeEventListener("timeupdate", reset);
      el.currentTime = 0;
    };
    el.addEventListener("timeupdate", reset);
    el.currentTime = 1e101;
  }

  return video ? (
    <video
      ref={ref}
      controls
      playsInline
      preload="metadata"
      onLoadedMetadata={fixDuration}
      className={cn("bg-muted aspect-video w-full rounded-xl object-contain", className)}
    />
  ) : (
    <audio ref={ref} controls preload="metadata" onLoadedMetadata={fixDuration} className={cn("w-full", className)} />
  );
}
