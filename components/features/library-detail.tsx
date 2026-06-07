"use client";

import Link from "next/link";
import { ArrowLeft, Phone, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import { LibraryIcon } from "@/components/features/library-icon";
import { PageTransition } from "@/components/features/page-transition";
import { useT } from "@/lib/i18n";
import { useLibraryEntry } from "@/lib/i18n-content";

export function LibraryDetail({ id }: { id: string }) {
  const t = useT();
  const entry = useLibraryEntry(id);
  if (!entry) return null;

  const isFirstAid = entry.category === "firstaid";

  return (
    <PageTransition className="mx-auto max-w-md space-y-5 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <Link
        href="/library"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 transition-colors hover:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("library.backToLibrary")}
      </Link>

      {/* Hero */}
      <header className="space-y-3">
        <span
          className={cn(
            "flex h-16 w-16 items-center justify-center rounded-2xl",
            isFirstAid ? "bg-red-950/40 text-red-400" : "bg-blue-950/40 text-blue-400",
          )}
        >
          <LibraryIcon name={entry.icon} className="h-8 w-8" />
        </span>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            {t(`library.cat.${entry.category}`)}
          </span>
          <h1 className="mt-1 text-3xl font-bold leading-tight text-zinc-50">{entry.title}</h1>
        </div>
        <p className="text-base leading-relaxed text-zinc-300">{entry.summary}</p>
      </header>

      {/* Call 911 callout */}
      {entry.when_to_call_911 && (
        <section
          aria-label={t("library.ariaWhenCall911")}
          className="space-y-3 rounded-xl border border-red-800 bg-red-950 p-4"
        >
          <p className="text-base font-semibold leading-relaxed text-red-50">
            <span className="font-bold">{t("library.call911If")}</span>
            {entry.when_to_call_911}
          </p>
          <a
            href="tel:911"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-red-600 text-lg font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-red-950"
          >
            <Phone className="h-5 w-5" aria-hidden />
            {t("library.call911Now")}
          </a>
        </section>
      )}

      {/* Steps */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("library.steps")}</h2>
        <ol className="space-y-3">
          {entry.steps.map((step, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-lg font-bold tabular-nums text-zinc-50"
                aria-hidden
              >
                {i + 1}
              </span>
              <p className="self-center text-lg leading-relaxed text-zinc-100">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Warnings */}
      {entry.warnings.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500">
            {t("library.warnings")}
          </h2>
          <ul className="space-y-2">
            {entry.warnings.map((warning, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-red-900 bg-red-950/60 p-4"
              >
                <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden />
                <p className="text-base leading-relaxed text-red-100">{warning}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="pb-2 text-center text-xs text-zinc-600">
        {t("library.disclaimer")}
      </p>
    </PageTransition>
  );
}
