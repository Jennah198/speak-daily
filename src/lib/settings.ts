"use client";

import { useSyncExternalStore } from "react";

/** Small preferences live in localStorage. Recordings and history live in IndexedDB. */
export type Settings = {
  /** Record with the camera, or microphone only (smaller files). */
  mode: "video" | "audio";
  /** Suggested speaking time for the daily topic, in minutes. 0 = no target. */
  targetMinutes: number;
  /** Optional live captions via the browser's speech recognition. Off by default. */
  transcribe: boolean;
  /** Optional YouTube Data API key for searching videos in the library. */
  youtubeKey: string;
  /** OAuth client id for uploading to the user's own channel. Falls back to NEXT_PUBLIC_GOOGLE_CLIENT_ID. */
  youtubeClientId: string;
  /** Visibility of uploaded videos. Public unless the user changes it. */
  youtubePrivacy: "public" | "unlisted" | "private";
  /** Upload each saved video recording automatically once YouTube is connected. */
  youtubeAutoUpload: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  mode: "video",
  targetMinutes: 2,
  transcribe: false,
  youtubeKey: "",
  youtubeClientId: "",
  youtubePrivacy: "public",
  youtubeAutoUpload: true,
};

const KEY = "settings";
const EVENT = "settings-change";

let cache: { raw: string | null; value: Settings } | null = null;

function read(): Settings {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (cache && cache.raw === raw) return cache.value;
  let value = DEFAULT_SETTINGS;
  try {
    if (raw) value = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  cache = { raw, value };
  return value;
}

export function saveSettings(patch: Partial<Settings>) {
  const next = { ...read(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS);
}

export function getSettings(): Settings {
  return read();
}
