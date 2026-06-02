"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { getAutoLocation } from "@/lib/location";
import { db } from "@/lib/db";
import { log } from "@/lib/log";

export type LatLng = { lat: number; lng: number };
export type ManualLocation = LatLng & { label: string };
export type LocationMode = "auto" | "manual";

type LocationStore = {
  mode: LocationMode;
  manualLocation: ManualLocation | null;
  autoLocation: LatLng | null;
  /** Epoch ms of the last auto fix — used to expire it after 5 min. */
  autoFetchedAt: number | null;

  setMode: (mode: LocationMode) => void;
  setManualLocation: (location: ManualLocation | null) => void;
  refreshAutoLocation: () => Promise<void>;
};

/**
 * Dexie-backed storage for zustand persist. Keeps `mode` + `manualLocation` in
 * IndexedDB (no backend) so the user's location override survives reloads. Every
 * call is guarded — IndexedDB is absent during SSR and in some private modes.
 */
const dexieStorage: StateStorage = {
  getItem: async (name) => {
    try {
      if (typeof indexedDB === "undefined") return null;
      const row = await db.appState.get(name);
      return row?.value ?? null;
    } catch (err) {
      log.warn("location store read failed:", err);
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      if (typeof indexedDB === "undefined") return;
      await db.appState.put({ key: name, value });
    } catch (err) {
      log.warn("location store write failed:", err);
    }
  },
  removeItem: async (name) => {
    try {
      if (typeof indexedDB === "undefined") return;
      await db.appState.delete(name);
    } catch (err) {
      log.warn("location store clear failed:", err);
    }
  },
};

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      mode: "auto",
      manualLocation: null,
      autoLocation: null,
      autoFetchedAt: null,

      setMode: (mode) => set({ mode }),
      setManualLocation: (manualLocation) => set({ manualLocation }),

      refreshAutoLocation: async () => {
        try {
          const { lat, lng } = await getAutoLocation();
          set({ autoLocation: { lat, lng }, autoFetchedAt: Date.now() });
        } catch (err) {
          // Denied / timeout / unsupported — keep any previous fix so
          // useLocation() can fall back to manual or the demo region.
          log.warn("auto location refresh failed:", err);
        }
      },
    }),
    {
      name: "beready:location",
      storage: createJSONStorage(() => dexieStorage),
      // Only the user's choices are durable. The live auto fix is re-acquired on
      // demand by useLocation() and never persisted.
      partialize: (s) => ({ mode: s.mode, manualLocation: s.manualLocation }),
    }
  )
);
