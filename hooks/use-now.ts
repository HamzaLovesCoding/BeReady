"use client";

import { useEffect, useState } from "react";

/**
 * A clock that re-renders on an interval. Used for live "X ago" / expiry countdowns
 * without each card owning its own timer. Defaults to a 30s tick.
 */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
