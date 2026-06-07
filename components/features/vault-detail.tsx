"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreVertical } from "lucide-react";
import { VaultUnlock } from "@/components/features/vault-unlock";
import { VaultViewer } from "@/components/features/vault-viewer";
import { VaultDocActions } from "@/components/features/vault-doc-actions";
import { useVaultStore } from "@/stores/vault";
import { getVaultDoc, type VaultMeta } from "@/lib/db";
import { log } from "@/lib/log";
import { useT } from "@/lib/i18n";

/** Full-screen viewer for one encrypted document, with rename/delete actions. */
export function VaultDetail({ id }: { id: number }) {
  const t = useT();
  const router = useRouter();
  const unlocked = useVaultStore((s) => s.unlocked);
  const vaultKey = useVaultStore((s) => s.key);

  // undefined = loading, null = not found.
  const [meta, setMeta] = useState<VaultMeta | null | undefined>(undefined);
  const [menuOpen, setMenuOpen] = useState(false);

  const reload = useCallback(async () => {
    if (Number.isNaN(id)) {
      setMeta(null);
      return;
    }
    try {
      setMeta((await getVaultDoc(id)) ?? null);
    } catch (err) {
      log.error("vault: load document failed", err);
      setMeta(null);
    }
  }, [id]);

  useEffect(() => {
    if (unlocked) void reload();
  }, [unlocked, reload]);

  // Gate: the vault may have been locked, or this opened cold via a deep link.
  if (!unlocked || !vaultKey) return <VaultUnlock />;

  return (
    <div className="flex flex-col">
      <header className="flex items-center justify-between border-b border-zinc-800 px-2 py-2">
        <Link
          href="/vault"
          aria-label={t("vault.ariaBack")}
          className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-300 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <p className="min-w-0 flex-1 truncate px-2 text-center font-semibold text-zinc-50">
          {meta ? meta.label : t("vault.documentFallback")}
        </p>
        <button
          onClick={() => setMenuOpen(true)}
          aria-label={t("vault.ariaOptions")}
          disabled={!meta}
          className="flex h-11 w-11 items-center justify-center rounded-full text-zinc-300 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-40"
        >
          <MoreVertical className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <div className="h-[calc(100dvh-9rem)] min-h-[60dvh] bg-zinc-950">
        {meta === undefined ? (
          <Centered>{t("vault.loading")}</Centered>
        ) : meta === null ? (
          <Centered>{t("vault.notExist")}</Centered>
        ) : (
          <VaultViewer
            meta={meta}
            vaultKey={vaultKey}
            onLongPress={() => setMenuOpen(true)}
          />
        )}
      </div>

      {meta && (
        <VaultDocActions
          meta={meta}
          open={menuOpen}
          onOpenChange={setMenuOpen}
          onChanged={reload}
          onDeleted={() => router.push("/vault")}
        />
      )}
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full items-center justify-center text-zinc-400">
      {children}
    </div>
  );
}
