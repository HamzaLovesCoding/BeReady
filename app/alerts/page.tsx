import type { Metadata } from "next";

import { AlertsFeed } from "@/components/features/alerts-feed";
import { PageTransition } from "@/components/features/page-transition";

export const metadata: Metadata = { title: "Alerts" };

// Alert data is fetched client-side (NWS API + Zustand) — server renders the shell.
export default function AlertsPage() {
  return (
    <PageTransition className="mx-auto max-w-md space-y-6 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Alerts</h1>
        <p className="mt-2 text-sm text-zinc-500">National Weather Service · your area</p>
      </header>

      <AlertsFeed />
    </PageTransition>
  );
}
