"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { type LibraryCategory } from "@/lib/library";
import { LibraryIcon } from "@/components/features/library-icon";
import { PageTransition } from "@/components/features/page-transition";
import { useT } from "@/lib/i18n";
import { useLibrary } from "@/lib/i18n-content";

type Filter = "all" | LibraryCategory;

const FILTERS: { value: Filter; labelKey: string }[] = [
  { value: "all", labelKey: "library.filter.all" },
  { value: "firstaid", labelKey: "library.cat.firstaid" },
  { value: "survival", labelKey: "library.cat.survival" },
];

export function LibraryIndex() {
  const t = useT();
  const entries = useLibrary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesCategory = filter === "all" || entry.category === filter;
      const matchesQuery = q === "" || entry.title.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [entries, query, filter]);

  return (
    <PageTransition className="mx-auto max-w-md space-y-4 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">
          {t("library.title")}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          {t("library.availableOffline", { count: entries.length })}
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-amber-900/50 bg-amber-950/40 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden />
        <p className="text-sm text-amber-100">
          {t("library.disclaimer")}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("library.searchPlaceholder")}
          aria-label={t("library.searchAria")}
          className="h-12 w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-12 pr-4 text-base text-zinc-50 placeholder:text-zinc-500 focus-visible:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        />
      </div>

      {/* Filter chips */}
      <div className="flex gap-2" role="group" aria-label={t("library.filterAria")}>
        {FILTERS.map(({ value, labelKey }) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={active}
              className={cn(
                "rounded-full px-4 py-2 text-sm transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                active
                  ? "bg-zinc-50 font-medium text-zinc-950"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800",
              )}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {/* Results */}
      {results.length === 0 ? (
        <p className="py-12 text-center text-sm text-zinc-500">
          {t("library.noMatch", { query })}
        </p>
      ) : (
        <ul className="space-y-3">
          {results.map((entry) => {
            const isFirstAid = entry.category === "firstaid";
            return (
              <li key={entry.id}>
                <Link
                  href={`/library/${entry.id}`}
                  className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition duration-200 ease-out hover:bg-zinc-800/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  {/* Colored left accent */}
                  <span
                    className={cn(
                      "absolute inset-y-0 left-0 w-1",
                      isFirstAid ? "bg-red-500" : "bg-blue-500",
                    )}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                      isFirstAid ? "bg-red-950/40 text-red-400" : "bg-blue-950/40 text-blue-400",
                    )}
                  >
                    <LibraryIcon name={entry.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold text-zinc-50">{entry.title}</span>
                    <span className="mt-0.5 block line-clamp-1 text-sm text-zinc-400">
                      {entry.summary}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-zinc-600" aria-hidden />
                  {entry.when_to_call_911 && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-950 px-2 py-0.5 text-xs font-bold text-red-300">
                      911
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </PageTransition>
  );
}
