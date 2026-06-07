"use client";

import { useMemo } from "react";
import checklistEn from "@/data/checklist.json";
import checklistEs from "@/data/checklist.es.json";
import libraryEn from "@/data/library.json";
import libraryEs from "@/data/library.es.json";
import type { ChecklistCategory } from "@/stores/preparedness";
import type { LibraryEntry } from "@/lib/library";
import { useLocale, type Locale } from "@/stores/locale";

/**
 * Locale-aware accessors for the bundled long-form content. The Spanish files
 * mirror the English structure exactly (same ids/slugs/icons), so completion state
 * and routing — which key off ids — stay language-independent.
 */
export function getChecklist(locale: Locale): ChecklistCategory[] {
  return (locale === "es" ? checklistEs : checklistEn) as ChecklistCategory[];
}

export function getLibrary(locale: Locale): LibraryEntry[] {
  return (locale === "es" ? libraryEs : libraryEn) as LibraryEntry[];
}

export function useChecklist(): ChecklistCategory[] {
  const locale = useLocale();
  return useMemo(() => getChecklist(locale), [locale]);
}

export function useChecklistCategory(slug: string): ChecklistCategory | undefined {
  const list = useChecklist();
  return useMemo(() => list.find((c) => c.slug === slug), [list, slug]);
}

export function useLibrary(): LibraryEntry[] {
  const locale = useLocale();
  return useMemo(() => getLibrary(locale), [locale]);
}

export function useLibraryEntry(id: string): LibraryEntry | undefined {
  const list = useLibrary();
  return useMemo(() => list.find((e) => e.id === id), [list, id]);
}
