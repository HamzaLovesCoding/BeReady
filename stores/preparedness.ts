import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db } from "@/lib/db";
import checklistData from "@/data/checklist.json";

// ── Types ──────────────────────────────────────────────────────────────────

export type ChecklistItem = {
  id: string;
  title: string;
  description: string;
  recommended: boolean;
};

export type ChecklistCategory = {
  slug: string;
  name: string;
  icon: string;
  items: ChecklistItem[];
};

// ── Constants ──────────────────────────────────────────────────────────────

export const ALL_CATEGORIES = checklistData as ChecklistCategory[];
export const TOTAL_ITEMS = ALL_CATEGORIES.reduce((n, c) => n + c.items.length, 0);

// ── Store ──────────────────────────────────────────────────────────────────

type State = {
  completed: Record<string, boolean>;
  completedAt: Record<string, number>;  // itemId → Unix ms timestamp
  celebratedMilestones: number[];       // 25 / 50 / 75 / 100
};

type Actions = {
  toggleItem: (itemId: string, category: string) => void;
  markMilestoneCelebrated: (milestone: number) => void;
};

export type PreparednessStore = State & Actions;

export const usePreparednessStore = create<PreparednessStore>()(
  persist(
    (set, get) => ({
      completed: {},
      completedAt: {},
      celebratedMilestones: [],

      toggleItem: (itemId, category) => {
        const { completed, completedAt } = get();
        const next = !completed[itemId];
        const now = Date.now();
        const nextCompleted = { ...completed, [itemId]: next };
        const nextAt = { ...completedAt };
        if (next) nextAt[itemId] = now;
        else delete nextAt[itemId];

        set({ completed: nextCompleted, completedAt: nextAt });

        // Secondary Dexie write — fire and forget; localStorage persist is the primary fallback
        void (async () => {
          try {
            const row = await db.checklistProgress.where("itemId").equals(itemId).first();
            if (row) {
              await db.checklistProgress.update(row.id!, {
                completed: next,
                completedAt: next ? new Date(now).toISOString() : undefined,
              });
            } else {
              await db.checklistProgress.add({
                itemId,
                category,
                completed: next,
                completedAt: next ? new Date(now).toISOString() : undefined,
              });
            }
          } catch {
            // Silently continue — localStorage persist carries the state
          }
        })();
      },

      markMilestoneCelebrated: (milestone) => {
        set((s) => ({
          celebratedMilestones: s.celebratedMilestones.includes(milestone)
            ? s.celebratedMilestones
            : [...s.celebratedMilestones, milestone],
        }));
      },
    }),
    { name: "beready:preparedness" }
  )
);

// ── Selectors ──────────────────────────────────────────────────────────────

export const completedCount = (s: PreparednessStore) =>
  Object.values(s.completed).filter(Boolean).length;

export const totalCount = () => TOTAL_ITEMS;

export const readinessScore = (s: PreparednessStore) => {
  const n = Object.values(s.completed).filter(Boolean).length;
  return TOTAL_ITEMS > 0 ? Math.round((n / TOTAL_ITEMS) * 100) : 0;
};

export const categoryCompleted =
  (items: ChecklistItem[]) =>
  (s: PreparednessStore) =>
    items.filter((i) => s.completed[i.id]).length;
