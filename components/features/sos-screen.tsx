"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Phone, Users, X } from "lucide-react";
import { useSosStore } from "@/stores/sos";
import { SosActive } from "./sos-active";

export function SosScreen() {
  const phase = useSosStore((s) => s.phase);
  const activate = useSosStore((s) => s.activate);
  const loadContacts = useSosStore((s) => s.loadContacts);

  // Hydrate the in-memory contact mirror from Dexie when the screen opens.
  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  if (phase === "active") return <SosActive />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-28 pt-8 sm:max-w-lg sm:pt-12">
      <div className="mb-6 flex justify-end">
        <Link
          href="/"
          className="rounded-full bg-zinc-800 p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-label="Close SOS screen"
        >
          <X className="h-5 w-5" aria-hidden />
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <button
          onClick={activate}
          className="h-44 w-44 rounded-full bg-red-600 text-4xl font-black tracking-widest text-white shadow-2xl shadow-red-950 transition-transform animate-sos-pulse focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400 focus-visible:ring-offset-4 focus-visible:ring-offset-zinc-950 active:scale-95"
          aria-label="Activate SOS — start emergency broadcast"
        >
          SOS
        </button>
        <p className="max-w-xs text-center text-sm text-zinc-400">
          Tap to broadcast your live location, sound an alarm, flash a strobe, and
          text your emergency contacts.
        </p>
      </div>

      <div className="mt-8 space-y-3">
        <a
          href="tel:911"
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-red-600 text-lg font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <Phone className="h-5 w-5" aria-hidden />
          Call 911
        </a>

        <Link
          href="/settings/contacts"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-zinc-800 font-semibold text-zinc-300 transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        >
          <Users className="h-4 w-4" aria-hidden />
          Manage Emergency Contacts
        </Link>
      </div>
    </div>
  );
}
