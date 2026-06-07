import { DEMO_REGION } from "@/config/region";
import { db } from "@/lib/db";
import { log } from "@/lib/log";
import type { Locale } from "@/stores/locale";

// ── Places ─────────────────────────────────────────────────────────────────

export type PlaceCategory =
  | "shelter"
  | "hospital"
  | "gas"
  | "water"
  | "pharmacy"
  | "fire_station"
  | "police";

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  address?: string;
  phone?: string;
  lat: number;
  lng: number;
};

export const CATEGORY_META: Record<PlaceCategory, { label: string; color: string }> = {
  shelter: { label: "Shelter", color: "#10b981" }, // emerald
  hospital: { label: "Hospital", color: "#dc2626" }, // red
  gas: { label: "Fuel", color: "#f97316" }, // orange
  water: { label: "Water", color: "#3b82f6" }, // blue
  pharmacy: { label: "Pharmacy", color: "#ec4899" }, // pink
  fire_station: { label: "Fire Station", color: "#991b1b" }, // dark red
  police: { label: "Police", color: "#1d4ed8" }, // deep blue (distinct from water)
};

const KNOWN_CATEGORIES = new Set<PlaceCategory>(
  Object.keys(CATEGORY_META) as PlaceCategory[]
);

/** Reshape the static places.geojson FeatureCollection into typed point records. */
export function parsePlaces(fc: GeoJSON.FeatureCollection): Place[] {
  const places: Place[] = [];
  fc.features.forEach((f, i) => {
    if (f.geometry?.type !== "Point") return;
    const props = (f.properties ?? {}) as Record<string, unknown>;
    const type = String(props.type ?? "");
    if (!KNOWN_CATEGORIES.has(type as PlaceCategory)) return;
    const [lng, lat] = f.geometry.coordinates as [number, number];
    places.push({
      id: `${type}-${i}`,
      name: String(props.name ?? "Unknown"),
      category: type as PlaceCategory,
      address: props.address ? String(props.address) : undefined,
      phone: props.phone ? String(props.phone) : undefined,
      lat,
      lng,
    });
  });
  return places;
}

// ── Geometry / formatting ────────────────────────────────────────────────────

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres between two lat/lng points. */
export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** US-friendly distance label: feet under ~1 mile, else miles. Localized phrasing. */
export function formatDistance(meters: number, locale: Locale = "en"): string {
  const es = locale === "es";
  const feet = meters * 3.28084;
  if (feet < 1000) {
    const ft = Math.round(feet / 10) * 10;
    return es ? `a ${ft} pies` : `${ft} ft away`;
  }
  const miles = meters / 1609.34;
  const mi = miles.toFixed(miles < 10 ? 1 : 0);
  return es ? `a ${mi} millas` : `${mi} mi away`;
}

/**
 * "Open in Maps" deep link. iOS handles `geo:` poorly, so hand off to Apple Maps
 * there; every other platform gets the standard `geo:` intent (Android, etc.).
 */
export function buildMapsUri(lat: number, lng: number, label: string): string {
  const isIOS =
    typeof navigator !== "undefined" && /iP(hone|ad|od)/.test(navigator.userAgent);
  const q = encodeURIComponent(label);
  return isIOS
    ? `https://maps.apple.com/?ll=${lat},${lng}&q=${q}`
    : `geo:${lat},${lng}?q=${lat},${lng}(${q})`;
}

/** Is a point inside the pre-cached demo region bounds? */
export function isWithinDemoRegion(lat: number, lng: number): boolean {
  const [[swLat, swLng], [neLat, neLng]] = DEMO_REGION.bounds;
  return lat >= swLat && lat <= neLat && lng >= swLng && lng <= neLng;
}

// ── Tile pre-warming ─────────────────────────────────────────────────────────

export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

// OSM's tile usage policy forbids bulk downloads; cap how many tiles we ever warm
// and process low→high zoom so the most useful overview tiles cache first.
const MAX_PREWARM_TILES = 1200;
const PREWARM_CONCURRENCY = 6;
const PREWARM_FLAG_KEY = "beready:tiles_prewarmed";

type Tile = { z: number; x: number; y: number };

const lngToTileX = (lng: number, z: number) => Math.floor(((lng + 180) / 360) * 2 ** z);
const latToTileY = (lat: number, z: number) => {
  const rad = toRad(lat);
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * 2 ** z
  );
};

/** Every tile covering DEMO_REGION.bounds across the configured zoom range. */
export function tilesForDemoRegion(): Tile[] {
  const [[swLat, swLng], [neLat, neLng]] = DEMO_REGION.bounds;
  const [minZoom, maxZoom] = DEMO_REGION.zoomRange;
  const tiles: Tile[] = [];
  for (let z = minZoom; z <= maxZoom; z++) {
    const x0 = lngToTileX(swLng, z);
    const x1 = lngToTileX(neLng, z);
    // Tile Y grows southward, so the NE (max lat) corner gives the smaller Y.
    const y0 = latToTileY(neLat, z);
    const y1 = latToTileY(swLat, z);
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) {
        tiles.push({ z, x, y });
        if (tiles.length >= MAX_PREWARM_TILES) return tiles;
      }
    }
  }
  return tiles;
}

const tileUrl = ({ z, x, y }: Tile) =>
  TILE_URL.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));

/**
 * Fetch the demo-region tiles in the background so the Serwist service worker
 * caches them for offline use. Uses `no-cors` (the SW still caches the opaque
 * response under the same URL Leaflet later requests) and a small concurrency
 * pool. Aborts cleanly via `signal`; reports `(done, total)` progress.
 */
export async function prewarmTiles(
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal
): Promise<void> {
  const tiles = tilesForDemoRegion();
  const total = tiles.length;
  let done = 0;
  let cursor = 0;

  onProgress(0, total);

  const worker = async () => {
    while (cursor < tiles.length) {
      if (signal?.aborted) return;
      const tile = tiles[cursor++];
      try {
        await fetch(tileUrl(tile), { mode: "no-cors", signal });
      } catch {
        // Offline / aborted / rate-limited — skip; the SW caches whatever succeeds.
      }
      done++;
      onProgress(done, total);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(PREWARM_CONCURRENCY, total) }, worker)
  );
}

export async function getTilesPreWarmed(): Promise<boolean> {
  try {
    return (await db.appState.get(PREWARM_FLAG_KEY))?.value === "1";
  } catch (err) {
    log.warn("prewarm flag read failed:", err);
    return false;
  }
}

export async function setTilesPreWarmed(): Promise<void> {
  try {
    await db.appState.put({ key: PREWARM_FLAG_KEY, value: "1" });
  } catch (err) {
    log.warn("prewarm flag write failed:", err);
  }
}
