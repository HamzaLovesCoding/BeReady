"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  KeyRound,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageTransition } from "@/components/features/page-transition";
import { RecoveryCodeReveal } from "@/components/features/recovery-code-reveal";
import { LegacyContactForm } from "@/components/features/legacy-contact-form";
import { useVaultStore } from "@/stores/vault";
import { generateRecoveryCode } from "@/lib/crypto";
import { formatDate } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/stores/locale";

type View = "checking" | "idle" | "generating" | "show" | "confirmed" | "active";

/**
 * Legacy Access setup. Requires an unlocked vault (the master key must be in
 * memory to be re-wrapped). The plaintext recovery code lives only in local state
 * during the one-time reveal and is dropped the moment the user confirms.
 */
export function LegacyAccess() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const unlocked = useVaultStore((s) => s.unlocked);
  const vaultKey = useVaultStore((s) => s.key);
  const recoverySetUpAt = useVaultStore((s) => s.recoverySetUpAt);
  const busy = useVaultStore((s) => s.busy);
  const setupRecovery = useVaultStore((s) => s.setupRecovery);
  const removeRecovery = useVaultStore((s) => s.removeRecovery);
  const refreshRecoveryStatus = useVaultStore((s) => s.refreshRecoveryStatus);

  const [view, setView] = useState<View>("checking");
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  // Gate on unlock; load recovery status once the vault is open.
  useEffect(() => {
    if (!unlocked) {
      router.replace("/vault");
      return;
    }
    let active = true;
    void (async () => {
      await refreshRecoveryStatus();
      if (!active) return;
      setView((v) =>
        v === "checking"
          ? useVaultStore.getState().isRecoverySetUp
            ? "active"
            : "idle"
          : v
      );
    })();
    return () => {
      active = false;
    };
  }, [unlocked, router, refreshRecoveryStatus]);

  const handleGenerate = useCallback(async () => {
    if (!vaultKey) {
      setError("legacy.errUnlockFirst");
      return;
    }
    setError(null);
    setView("generating");
    const newCode = generateRecoveryCode();
    const ok = await setupRecovery(newCode, vaultKey);
    if (ok) {
      setCode(newCode);
      setView("show");
    } else {
      setError("legacy.errSetupFailed");
      setView(useVaultStore.getState().isRecoverySetUp ? "active" : "idle");
    }
  }, [vaultKey, setupRecovery]);

  function handleConfirmSaved() {
    setCode(null); // drop the plaintext code from memory
    setView("confirmed");
  }

  async function handleRemove() {
    const ok = await removeRecovery();
    setConfirmRemoveOpen(false);
    if (ok) {
      setCode(null);
      setView("idle");
    }
  }

  return (
    <PageTransition className="mx-auto max-w-md space-y-6 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <Link
        href="/vault"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("legacy.backToVault")}
      </Link>

      <header className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-950">
          <ShieldCheck className="h-6 w-6 text-amber-400" aria-hidden />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
            {t("legacy.title")}
          </h1>
          <p className="text-sm text-zinc-400">
            {t("legacy.subtitle")}
          </p>
        </div>
      </header>

      {view === "checking" && (
        <div className="flex justify-center py-16 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
        </div>
      )}

      {view === "idle" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-base leading-relaxed text-zinc-300">
              {t("legacy.explainer")}
            </p>
          </div>
          <Button onClick={handleGenerate} disabled={busy} className="w-full">
            <KeyRound className="h-5 w-5" aria-hidden />
            {t("legacy.generate")}
          </Button>
        </div>
      )}

      {view === "generating" && (
        <div className="flex flex-col items-center gap-3 py-16 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
          <p className="text-sm">{t("legacy.generating")}</p>
        </div>
      )}

      {view === "show" && code && (
        <RecoveryCodeReveal code={code} onConfirm={handleConfirmSaved} />
      )}

      {view === "confirmed" && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-900/50 bg-emerald-950/40 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden />
            <p className="text-sm font-medium text-emerald-100">
              {t("legacy.activeBanner")}
            </p>
          </div>
          <LegacyContactForm />
          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/vault">{t("legacy.done")}</Link>
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirmRemoveOpen(true)}
              disabled={busy}
              className="w-full text-red-400 hover:text-red-300"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
              {t("legacy.removeCode")}
            </Button>
          </div>
        </div>
      )}

      {view === "active" && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-900/50 bg-emerald-950/40 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden />
            <div>
              <p className="text-sm font-medium text-emerald-100">
                {recoverySetUpAt
                  ? t("legacy.activeSince", { date: formatDate(recoverySetUpAt, locale) })
                  : t("legacy.activeNoDate")}
              </p>
              <p className="mt-1 text-sm text-emerald-200/80">
                {t("legacy.regenNote")}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <Button onClick={handleGenerate} disabled={busy} className="w-full">
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <KeyRound className="h-5 w-5" aria-hidden />
              )}
              {t("legacy.removeAndRegen")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirmRemoveOpen(true)}
              disabled={busy}
              className="w-full text-red-400 hover:text-red-300"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
              {t("legacy.removeCode")}
            </Button>
          </div>
          <LegacyContactForm />
        </div>
      )}

      {error && (
        <p role="alert" className="text-center text-sm text-red-400">
          {t(error)}
        </p>
      )}

      <Dialog open={confirmRemoveOpen} onOpenChange={setConfirmRemoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("legacy.removeDialogTitle")}</DialogTitle>
            <DialogDescription>
              {t("legacy.removeDialogBody")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button
              variant="destructive"
              onClick={handleRemove}
              disabled={busy}
              className="w-full sm:w-auto"
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <Trash2 className="h-5 w-5" aria-hidden />
              )}
              {t("legacy.removeCodeBtn")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => setConfirmRemoveOpen(false)}
              className="w-full sm:w-auto"
            >
              {t("legacy.keepIt")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
