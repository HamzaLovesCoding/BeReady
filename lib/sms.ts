import type { Coords } from "./location";
import type { Locale } from "@/stores/locale";

export function buildSosMessage(
  coords: Coords | null,
  customNote?: string,
  locale: Locale = "en"
): string {
  const es = locale === "es";
  const header = es ? "🚨 EMERGENCIA — necesito ayuda." : "🚨 EMERGENCY — I need help.";
  const myLocation = es ? "Mi ubicación:" : "My location:";
  const unavailable = es ? "\nUbicación no disponible." : "\nLocation unavailable.";
  const sentVia = es ? "\n\nEnviado desde la app BeReady." : "\n\nSent via BeReady app.";

  const locationPart = coords
    ? `\n${myLocation} ${coords.latitude}, ${coords.longitude}` +
      `\nhttps://maps.google.com/?q=${coords.latitude},${coords.longitude}`
    : unavailable;

  return header + locationPart + (customNote ? `\n${customNote}` : "") + sentVia;
}

function smsBodySeparator(): string {
  // iOS uses &body=, Android uses ?body= — pick by UA, default to & (broadly accepted)
  return typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent)
    ? "&"
    : "?";
}

export function buildSmsUri(phone: string, body: string): string {
  return `sms:${phone}${smsBodySeparator()}body=${encodeURIComponent(body)}`;
}

/**
 * Single composer addressed to every contact. Comma-separated recipients are
 * accepted by both iOS and Android SMS handlers; one tap opens one draft.
 */
export function buildSmsUriMulti(phones: string[], body: string): string {
  const recipients = phones.map((p) => p.replace(/[^\d+]/g, "")).join(",");
  return `sms:${recipients}${smsBodySeparator()}body=${encodeURIComponent(body)}`;
}

export function buildTelUri(phone: string): string {
  return `tel:${phone.replace(/\D/g, "")}`;
}
