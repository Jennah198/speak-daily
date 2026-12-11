"use client";

import { useSyncExternalStore } from "react";

import { dateKey } from "./dates";

// Re-check once a minute so a page left open past midnight moves to the new day.
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

/** Today's local date, or null while rendering on the server (the static build has no "today"). */
export function useToday(): string | null {
  return useSyncExternalStore(subscribe, () => dateKey(), () => null);
}
