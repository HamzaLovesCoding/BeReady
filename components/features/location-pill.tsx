"use client";

import Link from "next/link";
import { MapPin, ChevronRight } from "lucide-react";
import { useLocation } from "@/hooks/useLocation";
import { useT } from "@/lib/i18n";

/** Shows a tappable badge on the home header when location is manual or fallback. */
export function LocationPill() {
  const { label, source } = useLocation();
  const t = useT();

  if (source === "auto") return null;

  return (
    <Link
      href="/settings/location"
      className="inline-flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 transition-colors text-zinc-400 hover:text-zinc-200 rounded-full px-2 py-0.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      aria-label={t("locpill.aria", { label })}
    >
      <MapPin className="h-3 w-3 shrink-0" />
      <span className="max-w-[160px] truncate">{label}</span>
      <ChevronRight className="h-3 w-3 shrink-0" />
    </Link>
  );
}
