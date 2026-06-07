"use client";

import { CheckSquare, BookOpen, Map, Bell, Lock } from "lucide-react";

import { AlertBanner } from "@/components/features/alert-banner";
import { FeatureTile } from "@/components/features/FeatureTile";
import { ScoreRingConnected } from "@/components/features/score-ring-connected";
import { LocationPill } from "@/components/features/location-pill";
import { PageTransition } from "@/components/features/page-transition";
import { DEMO_REGION } from "@/config/region";
import { useT } from "@/lib/i18n";

export function HomeDashboard() {
  const t = useT();

  return (
    <PageTransition className="mx-auto max-w-md px-5 pt-8 pb-32 sm:max-w-lg sm:pt-12">
      {/* Header */}
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">BeReady</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-sm text-zinc-500">
            {DEMO_REGION.name} · {t("home.subtitle")}
          </p>
          <LocationPill />
        </div>
      </header>

      {/* Highest-severity active alert — client island, hidden when all-clear */}
      <div className="mt-6">
        <AlertBanner />
      </div>

      {/* Hero score ring — client island */}
      <div className="mt-12 flex justify-center">
        <ScoreRingConnected />
      </div>

      {/* Feature tiles */}
      <nav aria-label={t("home.ariaFeatureNav")} className="mt-16 space-y-3">
        <FeatureTile
          href="/checklist"
          label={t("home.tile.checklist.label")}
          description={t("home.tile.checklist.desc")}
          Icon={CheckSquare}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-950/40"
        />
        <FeatureTile
          href="/vault"
          label={t("home.tile.vault.label")}
          description={t("home.tile.vault.desc")}
          Icon={Lock}
          iconColor="text-amber-400"
          iconBg="bg-amber-950/40"
        />
        <FeatureTile
          href="/library"
          label={t("home.tile.library.label")}
          description={t("home.tile.library.desc")}
          Icon={BookOpen}
          iconColor="text-blue-400"
          iconBg="bg-blue-950/40"
        />
        <FeatureTile
          href="/map"
          label={t("home.tile.map.label")}
          description={t("home.tile.map.desc")}
          Icon={Map}
          iconColor="text-violet-400"
          iconBg="bg-violet-950/40"
        />
        <FeatureTile
          href="/alerts"
          label={t("home.tile.alerts.label")}
          description={t("home.tile.alerts.desc")}
          Icon={Bell}
          iconColor="text-red-400"
          iconBg="bg-red-950/40"
        />
      </nav>
    </PageTransition>
  );
}
