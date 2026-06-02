"use client";

import { useEffect } from "react";
import { DEMO_REGION } from "@/config/region";
import { useLocationStore } from "@/stores/location";

const AUTO_MAX_AGE_MS = 5 * 60 * 1000; // re-acquire the auto fix after 5 minutes

export type LocationSource = "auto" | "manual" | "fallback";

export type ResolvedLocation = {
  lat: number;
  lng: number;
  label: string;
  source: LocationSource;
};

/**
 * Central location source for every feature (map, alerts, SOS, home). Never call
 * navigator.geolocation directly from a component — read from here. Returns the
 * manual override in manual mode, the cached auto fix in auto mode (kicking off a
 * refresh when it is missing or older than 5 min), and the demo region as a
 * last-resort fallback when nothing is available.
 */
export function useLocation(): ResolvedLocation {
  const mode = useLocationStore((s) => s.mode);
  const manualLocation = useLocationStore((s) => s.manualLocation);
  const autoLocation = useLocationStore((s) => s.autoLocation);
  const autoFetchedAt = useLocationStore((s) => s.autoFetchedAt);
  const refreshAutoLocation = useLocationStore((s) => s.refreshAutoLocation);

  useEffect(() => {
    if (mode !== "auto") return;
    const stale =
      !autoLocation || !autoFetchedAt || Date.now() - autoFetchedAt > AUTO_MAX_AGE_MS;
    if (stale) void refreshAutoLocation();
  }, [mode, autoLocation, autoFetchedAt, refreshAutoLocation]);

  if (mode === "manual" && manualLocation) {
    return {
      lat: manualLocation.lat,
      lng: manualLocation.lng,
      label: manualLocation.label,
      source: "manual",
    };
  }

  if (mode === "auto" && autoLocation) {
    return {
      lat: autoLocation.lat,
      lng: autoLocation.lng,
      label: "Current location",
      source: "auto",
    };
  }

  const [lat, lng] = DEMO_REGION.center;
  return { lat, lng, label: "Novato, CA", source: "fallback" };
}
