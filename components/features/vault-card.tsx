"use client";

import Link from "next/link";
import { File, FileText, Image as ImageIcon } from "lucide-react";
import type { VaultMeta } from "@/lib/db";
import { formatBytes, formatDate } from "@/lib/utils";
import { useLocale } from "@/stores/locale";

function iconFor(mimeType: string) {
  if (mimeType.startsWith("image/")) return ImageIcon;
  if (mimeType === "application/pdf") return FileText;
  return File;
}

/** A single document card in the 2-column vault grid. */
export function VaultCard({ meta }: { meta: VaultMeta }) {
  const locale = useLocale();
  const Icon = iconFor(meta.mimeType);
  return (
    <Link
      href={`/vault/${meta.id}`}
      className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
      <div className="flex h-20 items-center justify-center rounded-lg bg-zinc-800">
        <Icon className="h-9 w-9 text-zinc-300" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-zinc-50" title={meta.label}>
          {meta.label}
        </p>
        <p className="mt-0.5 text-xs text-zinc-400">
          {formatDate(meta.createdAt, locale)} · {formatBytes(meta.size)}
        </p>
      </div>
    </Link>
  );
}
