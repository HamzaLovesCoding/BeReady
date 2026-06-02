import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Coords } from "@/lib/location";
import { SOS_COUNTDOWN_SECONDS } from "@/lib/constants";
import { listSosContacts, type SosContact } from "@/lib/db";

export type { SosContact };

export type SosPhase = "idle" | "countdown" | "active" | "cancelled";

type SosStore = {
  phase: SosPhase;
  contacts: SosContact[];
  countdown: number;
  activatedAt: string | null;
  location: Coords | null;
  customMessage: string;

  setPhase: (phase: SosPhase) => void;
  setContacts: (contacts: SosContact[]) => void;
  loadContacts: () => Promise<void>;
  setLocation: (loc: Coords) => void;
  setCustomMessage: (msg: string) => void;
  tickCountdown: () => void;
  activate: () => void;
  cancel: () => void;
};

export const useSosStore = create<SosStore>()(
  persist(
    (set, get) => ({
      phase: "idle",
      // In-memory mirror of the Dexie `sosContacts` table (the durable source of
      // truth). Hydrated via loadContacts() so the SOS screen reads synchronously.
      contacts: [],
      countdown: SOS_COUNTDOWN_SECONDS,
      activatedAt: null,
      location: null,
      customMessage: "",

      setPhase: (phase) => set({ phase }),
      setContacts: (contacts) => set({ contacts }),

      loadContacts: async () => {
        try {
          const contacts = await listSosContacts();
          set({ contacts });
        } catch {
          // IndexedDB unavailable (private mode / SSR) — keep current list
        }
      },

      setLocation: (location) => set({ location }),
      setCustomMessage: (customMessage) => set({ customMessage }),

      tickCountdown: () => {
        const next = get().countdown - 1;
        if (next <= 0) {
          get().activate();
        } else {
          set({ countdown: next });
        }
      },

      activate: () =>
        set({ phase: "active", activatedAt: new Date().toISOString(), countdown: 0 }),

      cancel: () =>
        set({ phase: "idle", countdown: SOS_COUNTDOWN_SECONDS, activatedAt: null }),
    }),
    {
      name: "beready:sos",
      // Contacts live in Dexie; only the user's custom note is persisted here.
      // Never persist live phase/countdown — SOS always starts idle on reload.
      partialize: (s) => ({ customMessage: s.customMessage }),
    }
  )
);
