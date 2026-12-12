"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Optional live captions using the browser's built-in speech recognition.
 * Off by default (see Settings): in Chrome and Edge the audio is sent to the
 * browser maker's speech service to be transcribed, which breaks the
 * "nothing leaves this device" promise, so it is only used if you opt in.
 * The recording itself is never sent anywhere.
 */

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function ctor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function captionsSupported() {
  return ctor() !== null;
}

export function useCaptions(enabled: boolean) {
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const wantRef = useRef(false);

  const start = useCallback(() => {
    const Ctor = ctor();
    if (!enabled || !Ctor) return;
    wantRef.current = true;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) setFinalText((t) => `${t}${t ? " " : ""}${r[0].transcript.trim()}`);
        else live += r[0].transcript;
      }
      setInterim(live);
    };
    // Recognition stops by itself after silence; restart while still recording.
    rec.onend = () => {
      if (wantRef.current) {
        try {
          rec.start();
        } catch {}
      }
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") wantRef.current = false;
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {}
  }, [enabled]);

  const stop = useCallback(() => {
    wantRef.current = false;
    recRef.current?.stop();
    recRef.current = null;
    setInterim("");
  }, []);

  const reset = useCallback(() => {
    setFinalText("");
    setInterim("");
  }, []);

  return { text: finalText, interim, start, stop, reset, active: enabled && captionsSupported() };
}
