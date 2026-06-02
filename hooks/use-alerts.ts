"use client";

import { useCallback, useEffect, useRef } from "react";

import { NWS_ALERTS_TTL_MS } from "@/lib/constants";
import { getCachedAlerts, persistAlertRead, refreshActiveAlerts } from "@/lib/alerts";
import { log } from "@/lib/log";
import { useAlertsStore } from "@/stores/alerts";
import { useLocation } from "@/hooks/useLocation";

/**
 * Single source of truth for the alerts feature. Hydrates the store from the Dexie
 * cache on mount (so the feed renders instantly, even offline), then fetches fresh
 * alerts for the current location and revalidates on tab focus / visibility and on a
 * TTL interval. This is the PWA stand-in for native background fetch: there is no
 * `expo-background-fetch` equivalent, and Periodic Background Sync is out of scope
 * (push/background) per CLAUDE.md, so we refresh opportunistically while the app is
 * open. Refetches whenever `useLocation()` changes (auto ⇄ manual ⇄ fallback).
 */
export function useAlerts() {
  const { lat, lng } = useLocation();
  const alerts = useAlertsStore((s) => s.alerts);
  const topAlert = useAlertsStore((s) => s.topAlert);
  const loading = useAlertsStore((s) => s.loading);
  const error = useAlertsStore((s) => s.error);
  const fromCache = useAlertsStore((s) => s.fromCache);
  const lastFetched = useAlertsStore((s) => s.lastFetched);
  const setAlerts = useAlertsStore((s) => s.setAlerts);
  const setLoading = useAlertsStore((s) => s.setLoading);
  const setError = useAlertsStore((s) => s.setError);
  const storeMarkRead = useAlertsStore((s) => s.markRead);

  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      const fresh = await refreshActiveAlerts(lat, lng);
      setAlerts(fresh, { fromCache: false });
    } catch (err) {
      log.warn("Alerts refresh failed:", err);
      const { alerts: cached, cachedAt } = await getCachedAlerts();
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      if (cachedAt !== null) {
        setAlerts(cached, { fetchedAt: cachedAt, fromCache: true });
        setError(
          offline
            ? "You're offline — showing cached alerts."
            : "Couldn't reach the National Weather Service — showing cached alerts."
        );
      } else {
        setError(
          offline
            ? "You're offline — no alerts cached yet."
            : "Couldn't reach the National Weather Service."
        );
      }
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [lat, lng, setAlerts, setLoading, setError]);

  // Hydrate from cache (if the store is empty), then fetch fresh. Re-runs on location change.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (useAlertsStore.getState().alerts.length === 0) {
        const { alerts: cached, cachedAt } = await getCachedAlerts();
        if (!cancelled && cachedAt !== null) {
          setAlerts(cached, { fetchedAt: cachedAt, fromCache: true });
        }
      }
      if (!cancelled) await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh, setAlerts]);

  // Revalidate when the tab regains focus/visibility, and on a TTL heartbeat.
  useEffect(() => {
    const revalidateIfStale = () => {
      if (useAlertsStore.getState().isStale()) void refresh();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") revalidateIfStale();
    };
    window.addEventListener("focus", revalidateIfStale);
    document.addEventListener("visibilitychange", onVisibility);
    const id = setInterval(revalidateIfStale, NWS_ALERTS_TTL_MS);
    return () => {
      window.removeEventListener("focus", revalidateIfStale);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(id);
    };
  }, [refresh]);

  const markRead = useCallback(
    (id: string) => {
      storeMarkRead(id);
      void persistAlertRead(id);
    },
    [storeMarkRead]
  );

  return { alerts, topAlert, loading, error, fromCache, lastFetched, refresh, markRead };
}
