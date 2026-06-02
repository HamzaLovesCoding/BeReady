"use client";

import { GEO_TIMEOUT_MS, GEO_MAX_AGE_MS } from "./constants";
import { log } from "./log";

export type Coords = { latitude: number; longitude: number; accuracy?: number };

const CACHE_KEY = "beready:last_location";

export async function getCurrentLocation(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
      return;
    }

    const timeout = setTimeout(() => {
      reject(new Error("Geolocation timed out"));
    }, GEO_TIMEOUT_MS + 500);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timeout);
        const coords: Coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(coords));
        } catch {
          // Private mode — ignore
        }
        resolve(coords);
      },
      (err) => {
        clearTimeout(timeout);
        log.warn("Geolocation error:", err.message);
        reject(err);
      },
      { timeout: GEO_TIMEOUT_MS, maximumAge: GEO_MAX_AGE_MS, enableHighAccuracy: true }
    );
  });
}

export function getCachedLocation(): Coords | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Coords;
  } catch {
    return null;
  }
}

export async function getLocationWithFallback(): Promise<Coords | null> {
  try {
    return await getCurrentLocation();
  } catch {
    return getCachedLocation();
  }
}

// ── useLocation architecture (auto mode + manual address override) ─────────────

/**
 * One-shot position for the location store / `useLocation()` hook, reshaped to
 * `{ lat, lng }`. Reuses getCurrentLocation()'s 10s timeout (GEO_TIMEOUT_MS) and
 * rejects on denial/timeout so callers can fall back to a manual or preset spot.
 */
export async function getAutoLocation(): Promise<{ lat: number; lng: number }> {
  const { latitude, longitude } = await getCurrentLocation();
  return { lat: latitude, lng: longitude };
}

export type GeocodeResult = { lat: number; lng: number; label: string };

/**
 * Address → coordinates via Nominatim (free, no API key). Returns up to 5 matches.
 * Sends a contact email in the User-Agent per Nominatim's usage policy (browsers
 * drop this header, but it applies in any server context). Callers must debounce
 * to ≤1 req/sec. Rejects on network/HTTP error so the caller can show a message.
 */
export async function geocodeAddress(query: string): Promise<GeocodeResult[]> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query
  )}&format=json&limit=5`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": `BeReady (${process.env.NEXT_PUBLIC_NWS_CONTACT_EMAIL ?? ""})`,
    },
  });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const rows = (await res.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
  }>;
  return rows.slice(0, 5).map((r) => ({
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    label: r.display_name,
  }));
}

/**
 * Live position stream for SOS. Wraps `watchPosition` so feature components never
 * touch `navigator.geolocation` directly (see CLAUDE.md location rules). Each update
 * is cached so the SOS screen can show a last-known fix even if the signal drops.
 * Returns a cleanup function that stops the watch.
 */
export function watchLocation(
  onUpdate: (coords: Coords) => void,
  onError?: (message: string) => void
): () => void {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    onError?.("Geolocation not supported");
    return () => {};
  }

  let watchId: number;
  try {
    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: Coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(coords));
        } catch {
          // Private mode — ignore
        }
        onUpdate(coords);
      },
      (err) => {
        log.warn("watchPosition error:", err.message);
        onError?.(err.message);
      },
      { enableHighAccuracy: true, timeout: GEO_TIMEOUT_MS, maximumAge: 2_000 }
    );
  } catch (err) {
    log.warn("watchPosition threw:", err);
    onError?.("Could not start location tracking");
    return () => {};
  }

  return () => {
    try {
      navigator.geolocation.clearWatch(watchId);
    } catch {
      // ignore
    }
  };
}

export function formatCoords(coords: Coords): string {
  const lat = coords.latitude.toFixed(5);
  const lng = coords.longitude.toFixed(5);
  const latDir = coords.latitude >= 0 ? "N" : "S";
  const lngDir = coords.longitude >= 0 ? "E" : "W";
  return `${Math.abs(Number(lat))}° ${latDir}, ${Math.abs(Number(lng))}° ${lngDir}`;
}
