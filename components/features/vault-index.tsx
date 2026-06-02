"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Lock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VaultUnlock } from "@/components/features/vault-unlock";
import { VaultEmptyState } from "@/components/features/vault-empty-state";
import { VaultCard } from "@/components/features/vault-card";
import { PageTransition } from "@/components/features/page-transition";
import { useVaultStore } from "@/stores/vault";
import { addVaultDoc, listVaultDocs, type VaultMeta } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { log } from "@/lib/log";

const ACCEPT = "application/pdf,image/*";

function docTypeFor(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "application/pdf") return "document";
  return "other";
}

/** Vault index: gate, then a 2-column grid of encrypted documents. */
export function VaultIndex() {
  const unlocked = useVaultStore((s) => s.unlocked);
  const vaultKey = useVaultStore((s) => s.key);
  const lock = useVaultStore((s) => s.lock);

  const [docs, setDocs] = useState<VaultMeta[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(async () => {
    try {
      setDocs(await listVaultDocs());
    } catch (err) {
      log.error("vault: list failed", err);
      setError("Could not read your documents.");
    }
  }, []);

  useEffect(() => {
    if (unlocked) void reload();
  }, [unlocked, reload]);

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
      setError("Could not add that file. Please try again.");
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
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Document Vault</h1>
          <p className="mt-2 text-sm text-zinc-500">
            AES-256 encrypted · stored only on this device
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={lock}
          aria-label="Lock vault"
          className="shrink-0"
        >
          <Lock className="h-4 w-4" aria-hidden />
          Lock
        </Button>
      </header>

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
        {adding ? "Encrypting…" : "Add document"}
      </Button>

      {error && (
        <p role="alert" className="text-center text-sm text-red-400">
          {error}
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
    </PageTransition>
  );
}
