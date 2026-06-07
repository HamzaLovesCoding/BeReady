"use client";

import { create } from "zustand";

export type Locale = "en" | "es";

const STORAGE_KEY = "beready:locale";

type LocaleStore = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggle: () => void;
  /** Read the persisted choice (client-only). Called once after mount so the first
   *  client render matches the server ("en"), avoiding a hydration mismatch. */
  hydrate: () => void;
};

function persist(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Private mode / storage disabled — runtime state still works for this session.
  }
}

export const useLocaleStore = create<LocaleStore>((set, get) => ({
  locale: "en",

  setLocale: (locale) => {
    persist(locale);
    set({ locale });
  },

  toggle: () => {
    const next: Locale = get().locale === "en" ? "es" : "en";
    persist(next);
    set({ locale: next });
  },

  hydrate: () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "es" || saved === "en") set({ locale: saved });
    } catch {
      // ignore
    }
  },
}));

/** Convenience selector hook. */
export const useLocale = (): Locale => useLocaleStore((s) => s.locale);
