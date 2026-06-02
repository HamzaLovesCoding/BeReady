"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";

// Leaflet cannot run on the server — load the map only on the client.
const MapView = dynamic(
  () => import("@/components/features/MapView").then((m) => m.MapView),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[calc(100dvh-5rem)] flex-col items-center justify-center gap-3 bg-zinc-900 text-zinc-600">
        <MapPin className="h-10 w-10 animate-pulse" aria-hidden />
        <p className="text-sm">Loading map…</p>
      </div>
    ),
  }
);

export default function MapPage() {
  return <MapView />;
}
