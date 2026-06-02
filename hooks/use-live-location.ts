"use client";

import { useEffect, useState } from "react";
import { watchLocation, getCachedLocation, type Coords } from "@/lib/location";

type LiveLocation = {
  coords: Coords | null;
  error: string | null;
};

/**
 * Continuous GPS stream for the SOS screen. Seeds from the last cached fix so a
 * coordinate is shown immediately (even offline), then replaces it with live
 * updates from watchPosition while `active` is true. Stops the watch on cleanup.
 */
export function useLiveLocation(active: boolean): LiveLocation {
  const [coords, setCoords] = useState<Coords | null>(() => getCachedLocation());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    setError(null);
    const stop = watchLocation(
      (next) => {
        setCoords(next);
        setError(null);
      },
      (message) => setError(message)
    );
    return stop;
  }, [active]);

  return { coords, error };
}
