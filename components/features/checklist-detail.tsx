"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import type { ChecklistItem } from "@/stores/preparedness";
import { usePreparednessStore, categoryCompleted, TOTAL_ITEMS, readinessScore } from "@/stores/preparedness";
import { useMilestoneCelebration } from "@/lib/use-milestone";
import { PageTransition } from "@/components/features/page-transition";
import { useT } from "@/lib/i18n";
import { useChecklistCategory } from "@/lib/i18n-content";

type Props = {
  slug: string;
};

function pctGradient(pct: number) {
  if (pct === 100) return "from-emerald-500 to-emerald-400";
  if (pct > 0) return "from-amber-500 to-amber-400";
  return "from-zinc-600 to-zinc-500";
}

export function ChecklistDetail({ slug }: Props) {
  const t = useT();
  const category = useChecklistCategory(slug);
  const toggleItem = usePreparednessStore((s) => s.toggleItem);
  const completed = usePreparednessStore((s) => s.completed);
  const items = category?.items ?? [];
  const done = usePreparednessStore(categoryCompleted(items));
  const score = usePreparednessStore(readinessScore);
  const total = items.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  // Avoid carpet-bombing every row: only the first couple of recommended items
  // in a category carry the badge.
  const badgeIds = new Set(
    items.filter((i) => i.recommended).slice(0, 2).map((i) => i.id)
  );

  useMilestoneCelebration();

  if (!category) return null;

  return (
    <PageTransition className="mx-auto max-w-md px-5 pt-8 pb-32 sm:max-w-lg sm:pt-12">
      {/* Back nav */}
      <Link
        href="/checklist"
        className="inline-flex items-center gap-1.5 rounded text-sm text-zinc-400 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("checklist.allCategories")}
      </Link>

      {/* Heading */}
      <div className="mt-4 space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">{category.name}</h1>
        <p className="text-sm text-zinc-500">
          {t("checklist.complete", { done, total })}
        </p>
      </div>

      {/* Category progress bar */}
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${pctGradient(pct)}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Overall score chip */}
      <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
        <span>{t("checklist.overall")}</span>
        <span
          className={`font-semibold ${
            score >= 75
              ? "text-emerald-400"
              : score >= 40
                ? "text-amber-400"
                : "text-red-400"
          }`}
        >
          {score}% ({Object.values(completed).filter(Boolean).length}/{TOTAL_ITEMS})
        </span>
      </div>

      {/* Item list */}
      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <ChecklistItemRow
            key={item.id}
            item={item}
            completed={!!completed[item.id]}
            showBadge={badgeIds.has(item.id)}
            onToggle={() => toggleItem(item.id, category.slug)}
          />
        ))}
      </ul>
    </PageTransition>
  );
}

function ChecklistItemRow({
  item,
  completed,
  showBadge,
  onToggle,
}: {
  item: ChecklistItem;
  completed: boolean;
  showBadge: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);

  return (
    <li
      className={`rounded-xl border transition-colors ${
        completed
          ? "border-emerald-900/50 bg-emerald-950/30"
          : "border-zinc-800 bg-zinc-900"
      }`}
    >
      <div className="flex items-start gap-3 p-5">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          role="checkbox"
          aria-checked={completed}
          aria-label={t(completed ? "checklist.ariaMarkIncomplete" : "checklist.ariaMarkComplete", { title: item.title })}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
            completed
              ? "border-emerald-500 bg-emerald-500"
              : "border-zinc-700 bg-zinc-800 hover:border-zinc-500"
          }`}
        >
          <AnimatePresence>
            {completed && (
              <motion.span
                key="check"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Check className="h-4 w-4 text-zinc-950" strokeWidth={3} aria-hidden />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Title + recommended badge — tap to expand */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="flex-1 space-y-1 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-expanded={expanded}
        >
          <span
            className={`block font-medium leading-snug transition-colors ${
              completed ? "text-zinc-500 line-through" : "text-zinc-50"
            }`}
          >
            {item.title}
          </span>

          {showBadge && !completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-400">
              <Star className="h-2.5 w-2.5" aria-hidden />
              {t("checklist.recommended")}
            </span>
          )}
        </button>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded((e) => !e)}
          aria-label={t(expanded ? "checklist.ariaCollapse" : "checklist.ariaExpand")}
          className="shrink-0 mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
        >
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="block"
          >
            <ChevronDown className="h-4 w-4 text-zinc-500" aria-hidden />
          </motion.span>
        </button>
      </div>

      {/* Description — animated expand */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="desc"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-5 pl-14 pr-5 text-sm leading-relaxed text-zinc-400">
              {item.description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
