import { NWS_BASE, NWS_USER_AGENT } from "@/lib/constants";
import { db, type AlertsCache } from "@/lib/db";
import { log } from "@/lib/log";
import { sortAlerts, type Alert, type AlertSeverity } from "@/stores/alerts";

// ── NWS response shape (only the fields we read) ───────────────────────────────

type NwsAlertProperties = {
  id?: string;
  event?: string | null;
  severity?: string | null;
  headline?: string | null;
  description?: string | null;
  instruction?: string | null;
  areaDesc?: string | null;
  effective?: string | null;
  expires?: string | null;
};

type NwsFeature = { id?: string; properties?: NwsAlertProperties };
type NwsResponse = { features?: NwsFeature[] };

const VALID_SEVERITIES: AlertSeverity[] = ["Extreme", "Severe", "Moderate", "Minor"];

function normalizeSeverity(value: string | null | undefined): AlertSeverity {
  return VALID_SEVERITIES.find((s) => s === value) ?? "Unknown";
}

function featureToAlert(f: NwsFeature): Alert | null {
  const p = f.properties;
  const id = f.id ?? p?.id;
  if (!p || !id) return null;
  const event = p.event?.trim() || "Weather Alert";
  return {
    id,
    type: event,
    event,
    severity: normalizeSeverity(p.severity),
    headline: p.headline?.trim() || event,
    description: p.description?.trim() || "",
    instruction: p.instruction?.trim() || "",
    area: p.areaDesc?.trim() || "",
    effective: p.effective || "",
    expires: p.expires || "",
    read: false,
  };
}

// ── Network ────────────────────────────────────────────────────────────────────

/**
 * Fetch active NWS alerts for a point. Throws on network/HTTP failure so callers
 * can fall back to the Dexie cache. The `User-Agent` is set per NWS policy; browsers
 * drop it (and api.weather.gov sends `Access-Control-Allow-Origin: *`, so CORS is
 * fine), but it applies in any server context. Results are deduped by id.
 */
export async function fetchActiveAlerts(lat: number, lng: number): Promise<Alert[]> {
  const url = `${NWS_BASE}/alerts/active?point=${lat.toFixed(4)},${lng.toFixed(4)}`;
  const res = await fetch(url, {
    headers: { Accept: "application/geo+json", "User-Agent": NWS_USER_AGENT },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`NWS request failed (${res.status})`);

  const json = (await res.json()) as NwsResponse;
  const byId = new Map<string, Alert>();
  for (const feature of json.features ?? []) {
    const alert = featureToAlert(feature);
    if (alert) byId.set(alert.id, alert);
  }
  return sortAlerts(Array.from(byId.values()));
}

// ── Dexie cache ──────────────────────────────────────────────────────────────────

function stripCacheMeta({ cachedAt, ...alert }: AlertsCache): Alert {
  void cachedAt; // drop the cache-only field; the rest matches the Alert shape
  return alert;
}

/**
 * Replace the cached active set with the latest fetch (so alerts that are no longer
 * active disappear offline too), stamping each row with the fetch time. Best-effort:
 * a Dexie failure (e.g. private mode) is logged, not thrown.
 */
export async function cacheActiveAlerts(alerts: Alert[]): Promise<void> {
  const cachedAt = new Date().toISOString();
  const rows: AlertsCache[] = alerts.map((a) => ({ ...a, cachedAt }));
  try {
    await db.transaction("rw", db.alertsCache, async () => {
      await db.alertsCache.clear();
      await db.alertsCache.bulkPut(rows);
    });
  } catch (err) {
    log.warn("Failed to cache alerts:", err);
  }
}

/** Read cached alerts plus the most recent fetch time (ms epoch), for offline render. */
export async function getCachedAlerts(): Promise<{ alerts: Alert[]; cachedAt: number | null }> {
  try {
    const rows = await db.alertsCache.toArray();
    if (rows.length === 0) return { alerts: [], cachedAt: null };
    const cachedAt = Math.max(...rows.map((r) => new Date(r.cachedAt).getTime()));
    return { alerts: sortAlerts(rows.map(stripCacheMeta)), cachedAt };
  } catch (err) {
    log.warn("Failed to read cached alerts:", err);
    return { alerts: [], cachedAt: null };
  }
}

/** Persist a single alert's read state so it survives reloads / offline. */
export async function persistAlertRead(id: string): Promise<void> {
  try {
    await db.alertsCache.update(id, { read: true });
  } catch (err) {
    log.warn("Failed to persist read state:", err);
  }
}

/**
 * Fetch fresh alerts, carry forward read flags for alerts that are still active,
 * cache the merged set, and return it sorted. Throws if the network fetch fails so
 * the caller can decide to show cached data instead.
 */
export async function refreshActiveAlerts(lat: number, lng: number): Promise<Alert[]> {
  const fresh = await fetchActiveAlerts(lat, lng);
  const existing = await db.alertsCache.toArray().catch(() => [] as AlertsCache[]);
  const readIds = new Set(existing.filter((a) => a.read).map((a) => a.id));
  const merged = fresh.map((a) => (readIds.has(a.id) ? { ...a, read: true } : a));
  await cacheActiveAlerts(merged);
  return merged;
}
