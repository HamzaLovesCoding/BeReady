import raw from "@/data/library.json";

export type LibraryCategory = "firstaid" | "survival";

export type LibraryEntry = {
  id: string;
  category: LibraryCategory;
  title: string;
  icon: string;
  summary: string;
  steps: string[];
  warnings: string[];
  when_to_call_911?: string;
};

export const LIBRARY_ENTRIES = raw as LibraryEntry[];

export const CATEGORY_LABELS: Record<LibraryCategory, string> = {
  firstaid: "First Aid",
  survival: "Survival",
};

export function getLibraryEntry(id: string): LibraryEntry | undefined {
  return LIBRARY_ENTRIES.find((entry) => entry.id === id);
}
