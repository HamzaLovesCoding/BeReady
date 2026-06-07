"use client";

import { ChevronDown, Clock, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn, formatCountdown } from "@/lib/utils";
import { alertColors, type AlertSeverityLevel } from "@/config/theme";
import type { Alert } from "@/stores/alerts";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/stores/locale";

type Props = {
  alert: Alert;
  /** Live clock (ms epoch) for the expiry countdown. */
  now: number;
  expanded?: boolean;
  onToggle?: () => void;
};

const SEVERITY_BADGE: Record<AlertSeverityLevel, React.ComponentProps<typeof Badge>["variant"]> = {
  Extreme: "extreme",
  Severe: "severe",
  Moderate: "moderate",
  Minor: "minor",
  Unknown: "default",
};

function formatExact(value: string, locale: string): string | null {
  if (!value) return null;
  const ts = new Date(value).getTime();
  if (Number.isNaN(ts)) return null;
  return new Date(ts).toLocaleString(locale === "es" ? "es-ES" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AlertCard({ alert, now, expanded = false, onToggle }: Props) {
  const t = useT();
  const locale = useLocale();
  const cfg = alertColors[alert.severity] ?? alertColors.Unknown;
  const countdown = formatCountdown(alert.expires, now, locale);
  const expired = !!alert.expires && new Date(alert.expires).getTime() <= now;
  const panelId = `alert-panel-${alert.id}`;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900",
        !alert.read && "ring-1 ring-inset ring-red-700/40"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-zinc-800/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
      >
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2">
            <Badge variant={SEVERITY_BADGE[alert.severity]}>{t(`alert.sev.${alert.severity}`)}</Badge>
            <span className={cn("truncate text-sm font-bold", cfg.text)}>{alert.event}</span>
            {!alert.read && (
              <span
                className="ml-auto h-2 w-2 shrink-0 rounded-full bg-red-500"
                aria-label={t("alerts.ariaUnread")}
              />
            )}
          </div>
          <p className="font-semibold leading-snug text-zinc-50">{alert.headline}</p>
          {alert.area && (
            <p className="mt-1.5 flex items-start gap-1 text-xs text-zinc-400">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
              <span className="line-clamp-1">{alert.area}</span>
            </p>
          )}
          {countdown && (
            <p
              className={cn(
                "mt-1 flex items-center gap-1 text-xs font-medium",
                expired ? "text-zinc-500" : "text-amber-400"
              )}
            >
              <Clock className="h-3 w-3 shrink-0" aria-hidden />
              {countdown}
            </p>
          )}
        </div>
        <ChevronDown
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0 text-zinc-500 transition-transform",
            expanded && "rotate-180"
          )}
          aria-hidden
        />
      </button>

      {expanded && (
        <div id={panelId} className="space-y-3 border-t border-zinc-800 px-4 pb-4 pt-3">
          {alert.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
              {alert.description}
            </p>
          )}
          {alert.instruction && (
            <div className="rounded-lg border border-amber-700/40 bg-amber-950/40 p-3">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-400">
                {t("alerts.whatToDo")}
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-amber-100">
                {alert.instruction}
              </p>
            </div>
          )}
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-zinc-500">
            {formatExact(alert.effective, locale) && (
              <div>
                <dt className="inline font-medium text-zinc-400">{t("alerts.effective")}</dt>
                <dd className="inline">{formatExact(alert.effective, locale)}</dd>
              </div>
            )}
            {formatExact(alert.expires, locale) && (
              <div>
                <dt className="inline font-medium text-zinc-400">{t("alerts.expires")}</dt>
                <dd className="inline">{formatExact(alert.expires, locale)}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </article>
  );
}
