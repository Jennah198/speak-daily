"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

/** Camera preview to watch your own mouth while you lip-sync. Never recorded. From the language-journal practice page. */
export function Mirror() {
  const [on, setOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) video.current.srcObject = s;
      })
      .catch(() => {
        setError("Couldn't open the camera.");
        setOn(false);
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [on]);

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          setError(null);
          setOn(!on);
        }}
      >
        {on ? "Close mirror" : "Open mirror (camera, not recorded)"}
      </Button>
      {on && <video ref={video} autoPlay playsInline muted className="aspect-video w-full -scale-x-100 rounded-xl object-cover" />}
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
