"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { GeoJSON, MapContainer, Marker, TileLayer } from "react-leaflet";
import { Crosshair, Route, WifiOff, X } from "lucide-react";

// Standard Next.js fix for Leaflet's default marker icons (broken by the bundler).
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

import { DEMO_REGION } from "@/config/region";
import { useLocation } from "@/hooks/useLocation";
import { cn } from "@/lib/utils";
import {
  TILE_URL,
  getTilesPreWarmed,
  isWithinDemoRegion,
  parsePlaces,
  prewarmTiles,
  setTilesPreWarmed,
  type Place,
} from "@/lib/map";
import { placeIcon, userIcon } from "@/components/features/map-icons";
import { MapLegend } from "@/components/features/map-legend";
import { MapPlaceDrawer } from "@/components/features/map-place-drawer";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/stores/locale";
import routesData from "@/data/routes.geojson";
import placesData from "@/data/places.geojson";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetinaUrl.src,
  iconUrl: iconUrl.src,
  shadowUrl: shadowUrl.src,
});

const routeStyle = (feature?: GeoJSON.Feature): L.PathOptions =>
  feature?.properties?.type === "alternate"
    ? { color: "#f59e0b", weight: 4, dashArray: "8,8", opacity: 0.95 }
    : { color: "#dc2626", weight: 5, opacity: 0.95 };

export function MapView() {
  const t = useT();
  const locale = useLocale();
  const loc = useLocation();
  const mapRef = useRef<L.Map | null>(null);
  const places = useMemo(() => parsePlaces(placesData), []);
  const [selected, setSelected] = useState<Place | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);
  const [online, setOnline] = useState(true);
  const [prewarm, setPrewarm] = useState<{ done: number; total: number } | null>(null);
  const [showRegionNotice, setShowRegionNotice] = useState(true);

  const outsideRegion = !isWithinDemoRegion(loc.lat, loc.lng);

  const recenter = useCallback(() => {
    mapRef.current?.flyTo([loc.lat, loc.lng], DEMO_REGION.defaultZoom, { duration: 0.75 });
  }, [loc.lat, loc.lng]);

  // Tooltip text depends on locale; the GeoJSON layer is re-keyed by locale so this rebinds.
  const onEachRoute = useCallback(
    (feature: GeoJSON.Feature, layer: L.Layer) => {
      const p = feature.properties ?? {};
      layer.bindTooltip(`${p.name ?? t("map.routeFallback")} · ${t("map.demoRoute")}`, {
        sticky: true,
      });
    },
    [t]
  );

  // Track connectivity for the offline banner.
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  // Pre-warm the demo-region tile cache once, in the background, while online.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      if (!navigator.onLine || (await getTilesPreWarmed())) return;
      setPrewarm({ done: 0, total: 0 });
      await prewarmTiles((done, total) => setPrewarm({ done, total }), controller.signal);
      if (!controller.signal.aborted) {
        await setTilesPreWarmed();
        setPrewarm(null);
      }
    })();
    return () => controller.abort();
  }, []);

  const prewarmPct =
    prewarm && prewarm.total > 0 ? Math.round((prewarm.done / prewarm.total) * 100) : 0;

  return (
    <div className="flex h-[calc(100dvh-5rem)] flex-col">
      <header className="shrink-0 border-b border-zinc-800 bg-zinc-950 px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-50">{t("map.title")}</h1>
        <p className="mt-0.5 text-xs text-zinc-400">
          {t("map.subtitle")}
        </p>
      </header>

      <div className="relative flex-1">
        <MapContainer
          ref={mapRef}
          center={DEMO_REGION.center}
          zoom={DEMO_REGION.defaultZoom}
          minZoom={9}
          maxZoom={18}
          zoomControl={false}
          scrollWheelZoom
          className="h-full w-full bg-zinc-900"
        >
          <TileLayer
            url={TILE_URL}
            maxZoom={18}
            minZoom={9}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {showRoutes && (
            <GeoJSON key={locale} data={routesData} style={routeStyle} onEachFeature={onEachRoute} />
          )}

          {places.map((p) => (
            <Marker
              key={p.id}
              position={[p.lat, p.lng]}
              icon={placeIcon(p.category)}
              eventHandlers={{ click: () => setSelected(p) }}
              title={p.name}
            />
          ))}

          <Marker position={[loc.lat, loc.lng]} icon={userIcon(loc.source)} />
        </MapContainer>

        <MapLegend />

        {/* Top-right controls — offset below the global language pill */}
        <div className="absolute right-3 top-16 z-[1000] flex flex-col gap-2">
          <ControlButton onClick={recenter} label={t("map.ariaRecenter")}>
            <Crosshair className="h-5 w-5" aria-hidden />
          </ControlButton>
          <ControlButton
            onClick={() => setShowRoutes((s) => !s)}
            label={showRoutes ? t("map.ariaHideRoutes") : t("map.ariaShowRoutes")}
            active={showRoutes}
          >
            <Route className="h-5 w-5" aria-hidden />
          </ControlButton>
        </div>

        {/* Pre-warm progress + out-of-region notice */}
        <div className="pointer-events-none absolute inset-x-0 top-3 z-[1000] flex flex-col items-center gap-2 px-16">
          {prewarm && (
            <div className="rounded-full border border-zinc-700 bg-zinc-950/90 px-3 py-1.5 text-xs font-medium text-zinc-200 shadow-lg backdrop-blur">
              {t("map.caching", { pct: prewarmPct })}
            </div>
          )}
          {outsideRegion && showRegionNotice && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-amber-700/60 bg-amber-950/90 px-3 py-2 text-xs text-amber-100 shadow-lg backdrop-blur">
              <span>{t("map.outOfRegion")}</span>
              <button
                type="button"
                onClick={() => setShowRegionNotice(false)}
                aria-label={t("map.ariaDismissNotice")}
                className="shrink-0 rounded-full p-0.5 text-amber-300 hover:text-amber-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Offline banner */}
        {!online && (
          <div className="absolute inset-x-0 bottom-0 z-[1000] flex items-center justify-center gap-2 bg-zinc-950/90 px-4 py-2 text-xs font-medium text-zinc-200 backdrop-blur">
            <WifiOff className="h-4 w-4 text-amber-400" aria-hidden />
            {t("map.offlineBanner")}
          </div>
        )}
      </div>

      <MapPlaceDrawer place={selected} userLoc={loc} onClose={() => setSelected(null)} />
    </div>
  );
}

function ControlButton({
  onClick,
  label,
  active,
  children,
}: {
  onClick: () => void;
  label: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 shadow-lg backdrop-blur transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
        active ? "bg-red-600 text-white" : "bg-zinc-950/85 text-zinc-100 hover:bg-zinc-800"
      )}
    >
      {children}
    </button>
  );
}
