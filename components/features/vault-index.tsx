"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Lock, Plus, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VaultUnlock } from "@/components/features/vault-unlock";
import { VaultEmptyState } from "@/components/features/vault-empty-state";
import { VaultCard } from "@/components/features/vault-card";
import { LegacyContactCard } from "@/components/features/legacy-contact-card";
import { PageTransition } from "@/components/features/page-transition";
import { useVaultStore } from "@/stores/vault";
import { addVaultDoc, listVaultDocs, type VaultMeta } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { log } from "@/lib/log";
import { useT } from "@/lib/i18n";

const ACCEPT = "application/pdf,image/*";

function docTypeFor(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "application/pdf") return "document";
  return "other";
}

/** Vault index: gate, then a 2-column grid of encrypted documents. */
export function VaultIndex() {
  const t = useT();
  const unlocked = useVaultStore((s) => s.unlocked);
  const vaultKey = useVaultStore((s) => s.key);
  const lock = useVaultStore((s) => s.lock);
  const isRecoverySetUp = useVaultStore((s) => s.isRecoverySetUp);
  const refreshRecoveryStatus = useVaultStore((s) => s.refreshRecoveryStatus);
  const unlockMethod = useVaultStore((s) => s.unlockMethod);
  const legacyInfo = useVaultStore((s) => s.legacyInfo);
  const loadLegacyInfo = useVaultStore((s) => s.loadLegacyInfo);

  const [docs, setDocs] = useState<VaultMeta[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [legacyDismissed, setLegacyDismissed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    try {
      setDocs(await listVaultDocs());
    } catch (err) {
      log.error("vault: list failed", err);
      setError("vault.errReadDocs");
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      void reload();
      void refreshRecoveryStatus();
      void loadLegacyInfo();
    }
  }, [unlocked, reload, refreshRecoveryStatus, loadLegacyInfo]);

  async function handleFiles(files: FileList | null) {
    if (!files?.length || !vaultKey) return;
    setAdding(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const bytes = await file.arrayBuffer();
        const { ciphertext, iv } = await encrypt(vaultKey, bytes);
        const now = new Date().toISOString();
        await addVaultDoc({
          docType: docTypeFor(file.type),
          label: file.name,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
          encryptedBlob: ciphertext,
          iv,
          createdAt: now,
          updatedAt: now,
        });
      }
      await reload();
    } catch (err) {
      log.error("vault: add document failed", err); // never logs file contents
      setError("vault.errAddFile");
    } finally {
      setAdding(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  // Gate: nothing renders until the master key is in memory.
  if (!unlocked || !vaultKey) return <VaultUnlock />;

  return (
    <PageTransition className="mx-auto max-w-md space-y-6 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50">{t("vault.title")}</h1>
          <p className="mt-2 text-sm text-zinc-500">
            {t("vault.indexSubtitle")}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={lock}
          aria-label={t("vault.ariaLock")}
          className="shrink-0"
        >
          <Lock className="h-4 w-4" aria-hidden />
          {t("vault.lock")}
        </Button>
      </header>

      {unlockMethod === "recovery" && legacyInfo && (
        <LegacyContactCard info={legacyInfo} />
      )}

      {!isRecoverySetUp && !legacyDismissed && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-900/50 bg-amber-950/40 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-amber-100">
              {t("vault.legacyBanner")}
            </p>
            <Link
              href="/vault/legacy"
              className="mt-2 inline-block text-sm font-semibold text-amber-300 hover:text-amber-200"
            >
              {t("vault.setUp")}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setLegacyDismissed(true)}
            aria-label={t("vault.ariaDismissLegacy")}
            className="-m-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-amber-400/70 hover:text-amber-200"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <Button
        onClick={() => inputRef.current?.click()}
        disabled={adding}
        className="w-full"
      >
        {adding ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : (
          <Plus className="h-5 w-5" aria-hidden />
        )}
        {adding ? t("vault.encrypting") : t("vault.addDocument")}
      </Button>

      {error && (
        <p role="alert" className="text-center text-sm text-red-400">
          {t(error)}
        </p>
      )}

      {docs === null ? (
        <div className="flex justify-center py-16 text-zinc-400">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
        </div>
      ) : docs.length === 0 ? (
        <VaultEmptyState />
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {docs.map((meta) => (
            <VaultCard key={meta.id} meta={meta} />
          ))}
        </div>
      )}

      {isRecoverySetUp && (
        <div className="pt-4 text-center">
          <Link
            href="/vault/legacy"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t("vault.manageLegacy")}
          </Link>
        </div>
      )}
    </PageTransition>
  );
}
