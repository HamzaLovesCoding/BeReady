import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/stores/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(value: string | number, locale: Locale = "en"): string {
  return new Date(value).toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Compact "time since" label, localized, e.g. "5 min ago" / "hace 5 min". */
export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now(),
  locale: Locale = "en"
): string {
  const diff = Math.max(0, now - timestamp);
  const es = locale === "es";
  if (diff < MINUTE) return es ? "ahora mismo" : "just now";
  if (diff < HOUR) {
    const m = Math.round(diff / MINUTE);
    return es ? `hace ${m} min` : `${m} min ago`;
  }
  if (diff < DAY) {
    const h = Math.round(diff / HOUR);
    return es ? `hace ${h} h` : `${h} hr ago`;
  }
  const d = Math.round(diff / DAY);
  if (es) return `hace ${d} ${d === 1 ? "día" : "días"}`;
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

/**
 * Countdown to an expiry time, localized, e.g. "Expires in 2h 15m" / "Caduca en 2 h 15 min".
 * Returns null when the target is missing/unparseable so callers can hide the label.
 */
export function formatCountdown(
  target: string | number | undefined,
  now: number = Date.now(),
  locale: Locale = "en"
): string | null {
  if (!target) return null;
  const ts = new Date(target).getTime();
  if (Number.isNaN(ts)) return null;
  const diff = ts - now;
  const es = locale === "es";
  if (diff <= 0) return es ? "Caducada" : "Expired";
  const totalMin = Math.floor(diff / MINUTE);
  if (totalMin < 60) {
    const m = Math.max(1, totalMin);
    return es ? `Caduca en ${m} min` : `Expires in ${m}m`;
  }
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h < 24) {
    if (es) return m > 0 ? `Caduca en ${h} h ${m} min` : `Caduca en ${h} h`;
    return m > 0 ? `Expires in ${h}h ${m}m` : `Expires in ${h}h`;
  }
  const days = Math.floor(h / 24);
  return es ? `Caduca en ${days} d ${h % 24} h` : `Expires in ${days}d ${h % 24}h`;
}
