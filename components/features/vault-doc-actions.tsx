"use client";

import { useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteVaultDoc, renameVaultDoc, type VaultMeta } from "@/lib/db";
import { log } from "@/lib/log";
import { useT } from "@/lib/i18n";

/**
 * Long-press / menu actions for a document: Rename and Delete (with confirmation).
 * `open` is controlled by the parent so a long-press on the viewer can open it.
 */
export function VaultDocActions({
  meta,
  open,
  onOpenChange,
  onChanged,
  onDeleted,
}: {
  meta: VaultMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const t = useT();
  const [mode, setMode] = useState<"menu" | "rename" | "delete">("menu");
  const [name, setName] = useState(meta.label);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  function close() {
    onOpenChange(false);
    setMode("menu");
    setName(meta.label);
  }

  async function handleRename() {
    if (!name.trim() || meta.id === undefined) return;
    setBusy(true);
    try {
      await renameVaultDoc(meta.id, name.trim());
      onChanged();
      close();
    } catch (err) {
      log.error("vault: rename failed", err);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (meta.id === undefined) return;
    setBusy(true);
    try {
      await deleteVaultDoc(meta.id);
      onDeleted();
    } catch (err) {
      log.error("vault: delete failed", err);
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      onClick={close}
    >
      <div
        className="w-full max-w-md space-y-3 rounded-2xl bg-zinc-900 p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {mode === "menu" && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate font-semibold text-zinc-50">{meta.label}</p>
              <button
                onClick={close}
                aria-label={t("vault.ariaClose")}
                className="shrink-0 rounded-full p-2 text-zinc-400 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <Button
              variant="default"
              onClick={() => setMode("rename")}
              className="w-full justify-start"
            >
              <Pencil className="h-5 w-5" aria-hidden /> {t("vault.rename")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => setMode("delete")}
              className="w-full justify-start"
            >
              <Trash2 className="h-5 w-5" aria-hidden /> {t("vault.delete")}
            </Button>
          </>
        )}

        {mode === "rename" && (
          <>
            <p className="font-semibold text-zinc-50">{t("vault.renameDocument")}</p>
            <input
              autoFocus
              aria-label={t("vault.ariaDocName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRename()}
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-base text-zinc-50 focus:border-red-500 focus-visible:outline-none"
            />
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setMode("menu")} className="flex-1">
                {t("vault.cancel")}
              </Button>
              <Button onClick={handleRename} disabled={busy} className="flex-1">
                {t("vault.saveBtn")}
              </Button>
            </div>
          </>
        )}

        {mode === "delete" && (
          <>
            <p className="font-semibold text-zinc-50">{t("vault.deleteConfirmTitle")}</p>
            <p className="text-sm text-zinc-400">
              {t("vault.deleteConfirmBody")}
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setMode("menu")} className="flex-1">
                {t("vault.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={busy}
                className="flex-1"
              >
                {t("vault.delete")}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
