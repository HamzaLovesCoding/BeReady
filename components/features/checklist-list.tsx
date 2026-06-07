"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

import {
  TOTAL_ITEMS,
  usePreparednessStore,
  completedCount,
  readinessScore,
  categoryCompleted,
} from "@/stores/preparedness";
import { useMilestoneCelebration } from "@/lib/use-milestone";
import { ScoreRing, scoreBandKey } from "@/components/features/ScoreRing";
import { PageTransition } from "@/components/features/page-transition";
import { useT } from "@/lib/i18n";
import { useChecklist } from "@/lib/i18n-content";

function scoreGradient(s: number) {
  if (s >= 70) return "from-emerald-500 to-emerald-400";
  if (s >= 40) return "from-amber-500 to-amber-400";
  return "from-red-600 to-red-500";
}

export function ChecklistList() {
  const t = useT();
  const categories = useChecklist();
  const total = TOTAL_ITEMS;
  const done = usePreparednessStore(completedCount);
  const score = usePreparednessStore(readinessScore);

  useMilestoneCelebration();

  return (
    <PageTransition className="mx-auto max-w-md px-5 pt-8 pb-32 sm:max-w-lg sm:pt-12">
      {/* Header */}
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">{t("checklist.title")}</h1>
        <p className="mt-2 text-sm text-zinc-500">
          {t("checklist.itemsComplete", { done, total })}
        </p>
      </header>

      {/* Readiness card with score ring */}
      <div className="mt-8 flex items-center gap-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <ScoreRing score={score} size={96} strokeWidth={8} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-zinc-50">{t("checklist.readinessScore")}</p>
          <p className="mt-0.5 text-sm text-zinc-400">{t(scoreBandKey(score))}</p>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs font-medium text-zinc-500">
              <span>{t("checklist.progress")}</span>
              <span className="tabular-nums">{done}/{total}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
              <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${scoreGradient(score)}`}
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category cards */}
      <ul className="mt-6 space-y-3">
        {categories.map((cat) => (
          <CategoryCard key={cat.slug} slug={cat.slug} name={cat.name} items={cat.items} />
        ))}
      </ul>
    </PageTransition>
  );
}

function CategoryCard({
  slug,
  name,
  items,
}: {
  slug: string;
  name: string;
  items: { id: string; title: string; description: string; recommended: boolean }[];
}) {
  const t = useT();
  const done = usePreparednessStore(categoryCompleted(items));
  const total = items.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const fill = pct === 100 ? "bg-emerald-500" : pct === 0 ? "bg-zinc-500" : "bg-amber-500";

  return (
    <li>
      <Link
        href={`/checklist/${slug}`}
        className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition duration-200 ease-out hover:bg-zinc-800/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        aria-label={t("checklist.ariaCategory", { name, done, total })}
      >
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-lg font-semibold text-zinc-50">{name}</span>
            <span className="shrink-0 text-sm tabular-nums text-zinc-400">
              {done}/{total}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
            <motion.div
              className={`h-full rounded-full ${fill}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs text-zinc-500">{t("checklist.pctComplete", { pct })}</p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-zinc-600" aria-hidden />
      </Link>
    </li>
  );
}
