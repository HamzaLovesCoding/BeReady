"use client";

import { useState } from "react";
import { BellOff, Loader2, MapPin, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";

import { AlertCard } from "@/components/features/AlertCard";
import { useAlerts } from "@/hooks/use-alerts";
import { useNow } from "@/hooks/use-now";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { useLocation } from "@/hooks/useLocation";
import { cn, formatRelativeTime } from "@/lib/utils";

const ONE_HOUR = 60 * 60 * 1000;

export function AlertsFeed() {
  const { alerts, loading, error, fromCache, lastFetched, refresh, markRead } = useAlerts();
  const { label, source } = useLocation();
  const now = useNow(30_000);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { pullDistance, armed } = usePullToRefresh({ onRefresh: refresh, disabled: loading });

  const stale = lastFetched !== null && now - lastFetched > ONE_HOUR;

  const toggle = (id: string) => {
    setExpandedId((current) => {
      if (current !== id) markRead(id);
      return current === id ? null : id;
    });
  };

  return (
    <div className="space-y-4">
      {/* Pull-to-refresh indicator */}
      {(pullDistance > 0 || loading) && (
        <div
          className="flex items-center justify-center overflow-hidden text-zinc-400"
          style={{ height: loading ? 28 : pullDistance }}
          aria-hidden
        >
          <RefreshCw
            className={cn("h-5 w-5", (armed || loading) && "text-red-400", loading && "animate-spin")}
            style={loading ? undefined : { transform: `rotate(${pullDistance * 3}deg)` }}
          />
        </div>
      )}

      {/* Status row: last updated + location + manual refresh */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn("text-sm font-medium", stale ? "text-red-400" : "text-zinc-300")}
            role="status"
            aria-live="polite"
          >
            {lastFetched ? `Updated ${formatRelativeTime(lastFetched, now)}` : "Loading alerts…"}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">
              {label}
              {source === "fallback" && " (demo)"}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          aria-label="Refresh alerts"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
        >
          <RefreshCw className={cn("h-5 w-5", loading && "animate-spin")} aria-hidden />
        </button>
      </div>

      {/* Offline / cached / unreachable banner */}
      {error && (
        <div
          className="flex items-start gap-2 rounded-xl border border-amber-700/40 bg-amber-950/40 p-3 text-amber-100"
          role="status"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden />
          <p className="text-xs">
            {error}
            {fromCache && lastFetched && ` Last updated ${formatRelativeTime(lastFetched, now)}.`}
          </p>
        </div>
      )}

      {/* List / loading / empty */}
      {alerts.length > 0 ? (
        <ul className="space-y-2">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <AlertCard
                alert={alert}
                now={now}
                expanded={expandedId === alert.id}
                onToggle={() => toggle(alert.id)}
              />
            </li>
          ))}
        </ul>
      ) : loading && !lastFetched ? (
        <div className="flex flex-col items-center gap-3 py-16 text-zinc-500">
          <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
          <p className="text-sm">Checking for active alerts…</p>
        </div>
      ) : (
        <div className="mt-24 flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-950/30 text-emerald-400">
            <BellOff className="h-10 w-10" aria-hidden />
          </div>
          <p className="mt-6 text-2xl font-semibold text-zinc-50">No active alerts</p>
          <p className="mx-auto mt-2 max-w-xs text-base text-zinc-400">
            You&apos;re all clear for {label}
            {source === "fallback" && " (demo)"}. Pull down or tap refresh to check again.
          </p>
        </div>
      )}

      {/* Safety footer */}
      <p className="flex items-center justify-center gap-1.5 pt-2 text-center text-xs text-zinc-600">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Source: National Weather Service. In a life-threatening emergency, call 911.
      </p>
    </div>
  );
}
