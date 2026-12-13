"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** The current tab lives in the URL hash so it survives reloads and can be linked to. */
export function useHashTab<T extends string>(tabs: readonly T[], fallback: T): [T, (t: T) => void] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const tab = (tabs as readonly string[]).includes(hash) ? (hash as T) : fallback;
  return [tab, (t: T) => (window.location.hash = t)];
}
