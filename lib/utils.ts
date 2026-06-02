import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(value: string | number): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Compact "time since" label, e.g. "just now", "5 min ago", "2 hr ago", "3 days ago". */
export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - timestamp);
  if (diff < MINUTE) return "just now";
  if (diff < HOUR) {
    const m = Math.round(diff / MINUTE);
    return `${m} min ago`;
  }
  if (diff < DAY) {
    const h = Math.round(diff / HOUR);
    return `${h} hr ago`;
  }
  const d = Math.round(diff / DAY);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

/**
 * Countdown to an expiry time, e.g. "Expires in 2h 15m", "Expires in 45m", "Expired".
 * Returns null when the target is missing/unparseable so callers can hide the label.
 */
export function formatCountdown(
  target: string | number | undefined,
  now: number = Date.now()
): string | null {
  if (!target) return null;
  const ts = new Date(target).getTime();
  if (Number.isNaN(ts)) return null;
  const diff = ts - now;
  if (diff <= 0) return "Expired";
  const totalMin = Math.floor(diff / MINUTE);
  if (totalMin < 60) return `Expires in ${Math.max(1, totalMin)}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h < 24) return m > 0 ? `Expires in ${h}h ${m}m` : `Expires in ${h}h`;
  const days = Math.floor(h / 24);
  return `Expires in ${days}d ${h % 24}h`;
}
