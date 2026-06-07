"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Save, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVaultStore } from "@/stores/vault";
import type { LegacyInfo } from "@/lib/db";
import { useT } from "@/lib/i18n";

/**
 * Owner-facing editor for the estate / legal contact shown to whoever recovers
 * the vault. Saved encrypted with the master key (requires an unlocked vault).
 */
export function LegacyContactForm() {
  const t = useT();
  const legacyInfo = useVaultStore((s) => s.legacyInfo);
  const loadLegacyInfo = useVaultStore((s) => s.loadLegacyInfo);
  const saveLegacyInfo = useVaultStore((s) => s.saveLegacyInfo);
  const busy = useVaultStore((s) => s.busy);

  const [form, setForm] = useState<LegacyInfo>({});
  const [saved, setSaved] = useState(false);

  // Load any existing record once, then seed the form.
  useEffect(() => {
    void loadLegacyInfo();
  }, [loadLegacyInfo]);

  useEffect(() => {
    if (legacyInfo) setForm(legacyInfo);
  }, [legacyInfo]);

  function update(field: keyof LegacyInfo, value: string) {
    setSaved(false);
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    // Trim and drop empty fields so blanks aren't stored.
    const cleaned: LegacyInfo = {};
    for (const [k, v] of Object.entries(form)) {
      const t = (v ?? "").trim();
      if (t) cleaned[k as keyof LegacyInfo] = t;
    }
    const ok = await saveLegacyInfo(cleaned);
    if (ok) {
      setForm(cleaned);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center gap-2">
        <Scale className="h-5 w-5 text-blue-400" aria-hidden />
        <h2 className="text-lg font-semibold text-zinc-50">{t("lcf.title")}</h2>
      </div>
      <p className="text-sm text-zinc-400">
        {t("lcf.desc")}
      </p>

      <div className="space-y-3">
        <Field
          label={t("lcf.contactName")}
          value={form.contactName ?? ""}
          onChange={(v) => update("contactName", v)}
          placeholder={t("lcf.contactNamePh")}
        />
        <Field
          label={t("lcf.firm")}
          value={form.firm ?? ""}
          onChange={(v) => update("firm", v)}
          placeholder={t("lcf.firmPh")}
        />
        <Field
          label={t("lcf.phone")}
          type="tel"
          value={form.phone ?? ""}
          onChange={(v) => update("phone", v)}
          placeholder={t("lcf.phonePh")}
        />
        <Field
          label={t("lcf.email")}
          type="email"
          value={form.email ?? ""}
          onChange={(v) => update("email", v)}
          placeholder={t("lcf.emailPh")}
        />
        <label className="block space-y-1">
          <span className="text-sm text-zinc-400">{t("lcf.notes")}</span>
          <textarea
            value={form.notes ?? ""}
            onChange={(e) => update("notes", e.target.value)}
            rows={4}
            placeholder={t("lcf.notesPh")}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-base text-zinc-50 placeholder:text-zinc-600 focus:border-blue-500 focus-visible:outline-none"
          />
        </label>
      </div>

      <Button onClick={handleSave} disabled={busy} className="w-full" variant={saved ? "safe" : "default"}>
        {busy ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : saved ? (
          <Check className="h-5 w-5" aria-hidden />
        ) : (
          <Save className="h-5 w-5" aria-hidden />
        )}
        {busy ? t("lcf.saving") : saved ? t("lcf.saved") : t("lcf.save")}
      </Button>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "tel" | "email";
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-zinc-400">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-base text-zinc-50 placeholder:text-zinc-600 focus:border-blue-500 focus-visible:outline-none"
      />
    </label>
  );
}
