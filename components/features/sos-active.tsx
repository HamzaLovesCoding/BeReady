"use client";

import { useEffect, useRef, useState } from "react";
import { Zap, Volume2, MessageSquare, Square, MapPin } from "lucide-react";
import { useSosStore } from "@/stores/sos";
import { useLiveLocation } from "@/hooks/use-live-location";
import { buildSosMessage, buildSmsUriMulti } from "@/lib/sms";
import {
  SOS_ALARM_SRC,
  SOS_STROBE_INTERVAL_MS,
  SOS_HAPTIC_INTERVAL_MS,
} from "@/lib/constants";
import { log } from "@/lib/log";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/stores/locale";

/**
 * Full-screen SOS broadcast. Streams live GPS, can flash the screen as a strobe,
 * loop an alarm, text every contact your location, and buzzes continuously. The
 * Stop button tears all of it down and returns the store to idle.
 */
export function SosActive() {
  const t = useT();
  const locale = useLocale();
  const cancel = useSosStore((s) => s.cancel);
  const contacts = useSosStore((s) => s.contacts);
  const customMessage = useSosStore((s) => s.customMessage);
  const { coords, error } = useLiveLocation(true);

  const [strobe, setStrobe] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [alarmOn, setAlarmOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Continuous haptic buzz while the screen is mounted. No-ops on iOS Safari.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    const buzz = () => {
      try {
        navigator.vibrate(300);
      } catch {
        // Unsupported — ignore
      }
    };
    buzz();
    const id = window.setInterval(buzz, SOS_HAPTIC_INTERVAL_MS);
    return () => {
      window.clearInterval(id);
      try {
        navigator.vibrate(0);
      } catch {
        // ignore
      }
    };
  }, []);

  // Strobe: toggle a full-white overlay at ~4Hz while enabled.
  useEffect(() => {
    if (!strobe) {
      setFlashOn(false);
      return;
    }
    const id = window.setInterval(() => setFlashOn((on) => !on), SOS_STROBE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [strobe]);

  function toggleAlarm() {
    const el = audioRef.current;
    if (!el) return;
    if (alarmOn) {
      el.pause();
      el.currentTime = 0;
      setAlarmOn(false);
      return;
    }
    el.volume = 1;
    el.play().then(
      () => setAlarmOn(true),
      (err) => log.warn("Alarm playback blocked:", err)
    );
  }

  function stop() {
    setStrobe(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    try {
      navigator.vibrate?.(0);
    } catch {
      // ignore
    }
    cancel();
  }

  const lat = coords ? coords.latitude.toFixed(5) : "—";
  const lng = coords ? coords.longitude.toFixed(5) : "—";
  const mapsUrl = coords
    ? `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`
    : null;
  const smsUri = buildSmsUriMulti(
    contacts.map((c) => c.phone),
    buildSosMessage(coords, customMessage, locale)
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#7f1d1d] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
      {/* Faked strobe — iOS PWAs cannot reach the camera torch */}
      {strobe && flashOn && (
        <div className="fixed inset-0 z-[110] bg-white" aria-hidden />
      )}

      <header className="flex items-center justify-center gap-3">
        <span className="h-3 w-3 animate-ping rounded-full bg-red-300" aria-hidden />
        <h1 className="text-2xl font-black uppercase tracking-[0.2em]">{t("sos.active")}</h1>
      </header>

      {/* Live GPS */}
      <div className="flex flex-1 flex-col items-center justify-center" aria-live="polite">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-red-200">
          {t("sos.liveLocation")}
        </p>
        <p className="font-mono text-5xl font-bold leading-tight sm:text-6xl">{lat}</p>
        <p className="font-mono text-5xl font-bold leading-tight sm:text-6xl">{lng}</p>
        {mapsUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-red-950/60 px-4 py-2 text-sm font-medium text-red-100 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MapPin className="h-4 w-4" aria-hidden />
            {t("sos.openInGoogleMaps")}
          </a>
        ) : (
          <p className="mt-4 text-sm text-red-200">
            {error ? t("sos.locUnavailable") : t("sos.acquiringGps")}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <ActionButton
          active={strobe}
          onClick={() => setStrobe((s) => !s)}
          icon={<Zap className="h-6 w-6" aria-hidden />}
          label={strobe ? t("sos.strobeOn") : t("sos.strobeOff")}
        />
        <ActionButton
          active={alarmOn}
          onClick={toggleAlarm}
          icon={<Volume2 className="h-6 w-6" aria-hidden />}
          label={alarmOn ? t("sos.alarmOn") : t("sos.alarmOff")}
        />
        {contacts.length > 0 ? (
          <a
            href={smsUri}
            className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-white text-lg font-bold text-red-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-900 active:scale-[0.98]"
          >
            <MessageSquare className="h-6 w-6" aria-hidden />
            {t("sos.sendText", { count: contacts.length })}
          </a>
        ) : (
          <p className="rounded-2xl bg-red-950/50 px-4 py-3 text-center text-sm text-red-100">
            {t("sos.noContacts1")}
            <a href="/settings/contacts" className="font-semibold underline">
              {t("sos.addOne")}
            </a>
            {t("sos.noContacts2")}
          </p>
        )}
      </div>

      {/* Stop */}
      <button
        onClick={stop}
        className="mt-4 flex h-16 w-full items-center justify-center gap-3 rounded-2xl border-2 border-red-300/60 bg-red-950 text-lg font-bold uppercase tracking-wider text-white hover:bg-red-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white active:scale-[0.98]"
      >
        <Square className="h-6 w-6 fill-current" aria-hidden />
        {t("sos.stop")}
      </button>

      <audio ref={audioRef} src={SOS_ALARM_SRC} loop preload="auto" />
    </div>
  );
}

function ActionButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-16 w-full items-center justify-center gap-3 rounded-2xl text-lg font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-900 active:scale-[0.98]",
        active
          ? "bg-amber-400 text-red-950"
          : "bg-red-800 text-white hover:bg-red-700"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
