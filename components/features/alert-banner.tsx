"use client";

import Link from "next/link";
import { ChevronRight, TriangleAlert } from "lucide-react";

import { useAlerts } from "@/hooks/use-alerts";
import { cn } from "@/lib/utils";
import { alertColors } from "@/config/theme";
import { useT } from "@/lib/i18n";

/**
 * Home-dashboard banner for the single highest-severity active alert. Reads
 * `topAlert` from the alerts store (kept fresh by `useAlerts()`) and links into the
 * full feed. Renders nothing when there's no active alert.
 */
export function AlertBanner() {
  const { topAlert } = useAlerts();
  const t = useT();
  if (!topAlert) return null;

  const cfg = alertColors[topAlert.severity] ?? alertColors.Unknown;
  const sevLabel = t(`alert.sev.${topAlert.severity}`);

  return (
    <Link
      href="/alerts"
      className={cn(
        "flex items-center gap-3 rounded-xl border border-zinc-800 p-4 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
        cfg.bg
      )}
      aria-label={t("alert.ariaBanner", { severity: sevLabel, headline: topAlert.headline })}
    >
      <TriangleAlert className={cn("h-6 w-6 shrink-0", cfg.text)} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className={cn("block text-xs font-bold uppercase tracking-wide", cfg.text)}>
          {sevLabel} · {topAlert.event}
        </span>
        <span className={cn("mt-0.5 block truncate text-sm font-semibold", cfg.text)}>
          {topAlert.headline}
        </span>
      </span>
      <ChevronRight className={cn("h-5 w-5 shrink-0", cfg.text)} aria-hidden />
    </Link>
  );
}
