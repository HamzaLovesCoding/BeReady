"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { MapPin, Navigation, RefreshCw, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useLocationStore } from "@/stores/location";
import { useLocation } from "@/hooks/useLocation";
import { geocodeAddress, type GeocodeResult } from "@/lib/location";
import { DEMO_PRESETS } from "@/config/region";
import { PageTransition } from "@/components/features/page-transition";

function SourceBadge({ source }: { source: "auto" | "manual" | "fallback" }) {
  if (source === "auto")
    return (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-900/60 text-emerald-400">
        GPS
      </span>
    );
  if (source === "manual")
    return (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-400">
        Manual
      </span>
    );
  return (
    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
      Demo fallback
    </span>
  );
}

export function LocationSettings() {
  const mode = useLocationStore((s) => s.mode);
  const autoLocation = useLocationStore((s) => s.autoLocation);
  const setMode = useLocationStore((s) => s.setMode);
  const setManualLocation = useLocationStore((s) => s.setManualLocation);
  const refreshAutoLocation = useLocationStore((s) => s.refreshAutoLocation);
  const resolved = useLocation();

  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      await refreshAutoLocation();
    } catch {
      setRefreshError("Could not get location. Check that location access is allowed.");
    } finally {
      setRefreshing(false);
    }
  }, [refreshAutoLocation]);

  const handleSwitchToAuto = useCallback(() => {
    setMode("auto");
    void handleRefresh();
  }, [setMode, handleRefresh]);

  const handleSwitchToManual = useCallback(() => {
    setMode("manual");
  }, [setMode]);

  const handleQueryChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setSearchError(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await geocodeAddress(val);
        setResults(res);
        if (res.length === 0) setSearchError(null);
      } catch {
        setSearchError("Search failed. Check your connection.");
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSelectResult = useCallback(
    (r: GeocodeResult) => {
      setManualLocation({ lat: r.lat, lng: r.lng, label: r.label });
      setQuery("");
      setResults([]);
    },
    [setManualLocation]
  );

  const handleSelectPreset = useCallback(
    (preset: (typeof DEMO_PRESETS)[number]) => {
      setManualLocation({
        lat: preset.coords[0],
        lng: preset.coords[1],
        label: preset.label,
      });
    },
    [setManualLocation]
  );

  return (
    <PageTransition className="mx-auto max-w-md space-y-6 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      {/* Header */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded text-sm text-zinc-400 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Home
        </Link>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-50">Location</h1>
        <p className="mt-2 text-sm text-zinc-500">Used for alerts, map, and SOS</p>
      </div>

      {/* Current location card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-zinc-400 shrink-0" />
          <span className="text-sm font-medium text-zinc-300">Current location</span>
          <div className="ml-auto">
            <SourceBadge source={resolved.source} />
          </div>
        </div>
        <p className="text-zinc-50 font-medium text-sm leading-snug pl-6 line-clamp-2">
          {resolved.label}
        </p>
        <p className="font-mono text-xs text-zinc-500 pl-6">
          {resolved.lat.toFixed(5)}°&nbsp;{resolved.lat >= 0 ? "N" : "S"},&nbsp;
          {Math.abs(resolved.lng).toFixed(5)}°&nbsp;{resolved.lng >= 0 ? "E" : "W"}
        </p>
      </div>

      {/* Mode toggle */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">
          Location mode
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSwitchToAuto}
            className={`h-12 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              mode === "auto"
                ? "bg-zinc-700 text-zinc-50"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
            }`}
            aria-pressed={mode === "auto"}
          >
            <Navigation className="inline h-4 w-4 mr-1.5 -mt-0.5" />
            Auto (GPS)
          </button>
          <button
            onClick={handleSwitchToManual}
            className={`h-12 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              mode === "manual"
                ? "bg-zinc-700 text-zinc-50"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-300"
            }`}
            aria-pressed={mode === "manual"}
          >
            <MapPin className="inline h-4 w-4 mr-1.5 -mt-0.5" />
            Manual
          </button>
        </div>
      </div>

      {/* Auto mode panel */}
      {mode === "auto" && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          <p className="text-sm text-zinc-400">
            {autoLocation
              ? "Location obtained from GPS."
              : "Waiting for GPS fix…"}
          </p>
          {refreshError && (
            <p className="text-sm text-red-400">{refreshError}</p>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 h-11 px-4 rounded-xl bg-zinc-800 text-zinc-300 text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {refreshing ? "Acquiring…" : "Refresh location"}
          </button>
        </div>
      )}

      {/* Manual mode panel */}
      {mode === "manual" && (
        <div className="space-y-4">
          {/* Address search */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">
              Search address
            </p>
            <div className="relative">
              <input
                type="search"
                value={query}
                onChange={handleQueryChange}
                placeholder="City, address, or zip code…"
                className="w-full h-12 bg-zinc-900 border border-zinc-700 rounded-xl px-4 pr-10 text-sm text-zinc-50 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-zinc-400" />
              )}
            </div>

            {searchError && (
              <p className="text-sm text-red-400 px-1">{searchError}</p>
            )}

            {results.length > 0 && (
              <ul className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-800">
                {results.map((r, i) => (
                  <li key={i}>
                    <button
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left px-4 py-3 text-sm text-zinc-200 hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-red-500 min-h-[44px]"
                    >
                      <span className="line-clamp-2">{r.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {query.trim() && !searching && results.length === 0 && !searchError && (
              <p className="text-sm text-zinc-500 px-1">No results found.</p>
            )}
          </div>

          {/* Demo presets */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">
              Quick presets
            </p>
            <ul className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-800">
              {DEMO_PRESETS.map((preset) => (
                <li key={preset.label}>
                  <button
                    onClick={() => handleSelectPreset(preset)}
                    className="w-full text-left px-4 py-3 hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-red-500 min-h-[44px]"
                  >
                    <span className="block text-sm font-medium text-zinc-100">
                      {preset.label}
                    </span>
                    <span className="block text-xs text-zinc-400 mt-0.5">
                      {preset.scenario}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Reset to auto */}
          <button
            onClick={handleSwitchToAuto}
            className="text-sm text-zinc-400 underline underline-offset-2 hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded px-1"
          >
            Switch back to Auto GPS
          </button>
        </div>
      )}
    </PageTransition>
  );
}
