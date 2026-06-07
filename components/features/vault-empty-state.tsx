"use client";

import { FileText, HeartPulse, Pill, ShieldCheck } from "lucide-react";
import { useT } from "@/lib/i18n";

const SUGGESTIONS = [
  { icon: ShieldCheck, labelKey: "vault.sug.ids.label", hintKey: "vault.sug.ids.hint" },
  { icon: FileText, labelKey: "vault.sug.insurance.label", hintKey: "vault.sug.insurance.hint" },
  { icon: Pill, labelKey: "vault.sug.rx.label", hintKey: "vault.sug.rx.hint" },
  { icon: HeartPulse, labelKey: "vault.sug.medical.label", hintKey: "vault.sug.medical.hint" },
];

/** Shown when the unlocked vault has no documents yet. */
export function VaultEmptyState() {
  const t = useT();
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h2 className="text-xl font-bold">{t("vault.emptyTitle")}</h2>
      <p className="mt-2 text-base text-zinc-400">{t("vault.emptyBody")}</p>
      <ul className="mt-6 space-y-3 text-left">
        {SUGGESTIONS.map(({ icon: Icon, labelKey, hintKey }) => (
          <li
            key={labelKey}
            className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-zinc-300" aria-hidden />
            <div>
              <p className="font-semibold text-zinc-50">{t(labelKey)}</p>
              <p className="text-sm text-zinc-400">{t(hintKey)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
