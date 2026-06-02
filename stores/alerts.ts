import { create } from "zustand";
import { NWS_ALERTS_TTL_MS } from "@/lib/constants";

export type AlertSeverity = "Extreme" | "Severe" | "Moderate" | "Minor" | "Unknown";

export type Alert = {
  id: string;
  type: string;        // NWS properties.event, mirrored for back-compat
  event: string;       // NWS properties.event (display title)
  severity: AlertSeverity;
  headline: string;
  description: string;
  instruction: string; // NWS properties.instruction ("what to do") — may be empty
  area: string;
  effective: string;
  expires: string;
  read: boolean;
};

// Higher rank = more urgent. Drives sort order + the home-screen banner.
export const SEVERITY_RANK: Record<AlertSeverity, number> = {
  Extreme: 4,
  Severe: 3,
  Moderate: 2,
  Minor: 1,
  Unknown: 0,
};

/** Sort by severity (most urgent first), then by effective time (most recent first). */
export function sortAlerts(alerts: Alert[]): Alert[] {
  return [...alerts].sort(
    (a, b) =>
      SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] ||
      new Date(b.effective).getTime() - new Date(a.effective).getTime()
  );
}

/** Highest-severity alert that hasn't expired — what the home banner shows. */
export function selectTopAlert(alerts: Alert[], now: number = Date.now()): Alert | null {
  const active = alerts.filter((a) => !a.expires || new Date(a.expires).getTime() > now);
  return sortAlerts(active)[0] ?? null;
}

type SetAlertsOpts = { fetchedAt?: number; fromCache?: boolean };

type AlertsStore = {
  alerts: Alert[];
  unreadCount: number;
  topAlert: Alert | null;
  lastFetched: number | null;
  fromCache: boolean;
  loading: boolean;
  error: string | null;

  setAlerts: (alerts: Alert[], opts?: SetAlertsOpts) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setLoading: (v: boolean) => void;
  setError: (msg: string | null) => void;
  isStale: () => boolean;
};

export const useAlertsStore = create<AlertsStore>((set, get) => ({
  alerts: [],
  unreadCount: 0,
  topAlert: null,
  lastFetched: null,
  fromCache: false,
  loading: false,
  error: null,

  setAlerts: (alerts, opts = {}) => {
    const { fetchedAt = Date.now(), fromCache = false } = opts;
    const sorted = sortAlerts(alerts);
    set({
      alerts: sorted,
      unreadCount: sorted.filter((a) => !a.read).length,
      topAlert: selectTopAlert(sorted),
      lastFetched: fetchedAt,
      fromCache,
      // A successful live refresh clears any prior error; a cache fallback keeps it.
      ...(fromCache ? {} : { error: null }),
    });
  },

  markRead: (id) => {
    const alerts = get().alerts.map((a) => (a.id === id ? { ...a, read: true } : a));
    set({ alerts, unreadCount: alerts.filter((a) => !a.read).length });
  },

  markAllRead: () => {
    const alerts = get().alerts.map((a) => ({ ...a, read: true }));
    set({ alerts, unreadCount: 0 });
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),

  isStale: () => {
    const { lastFetched } = get();
    if (!lastFetched) return true;
    return Date.now() - lastFetched > NWS_ALERTS_TTL_MS;
  },
}));
