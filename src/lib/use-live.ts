"use client";

import { useEffect, useState } from "react";

import { onChange } from "./db";

/**
 * Runs an IndexedDB read and re-runs it whenever stored data changes
 * (in this tab or another). `undefined` means still loading.
 */
export function useLive<T>(read: () => Promise<T>, deps: React.DependencyList = []): T | undefined {
  const [value, setValue] = useState<T | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    const run = () =>
      read()
        .then((v) => alive && setValue(v))
        .catch((e) => console.error(e));
    run();
    const off = onChange(run);
    return () => {
      alive = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return value;
}
