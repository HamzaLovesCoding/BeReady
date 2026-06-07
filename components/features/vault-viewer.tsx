"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { VaultMeta } from "@/lib/db";
import { decrypt } from "@/lib/crypto";
import { log } from "@/lib/log";
import { useT } from "@/lib/i18n";

/**
 * Decrypts a document into an in-memory object URL and renders it. The plaintext is
 * never written to disk; the blob URL is revoked on unmount / change, dropping the
 * decrypted bytes from memory. PDFs render via an <iframe> (browser viewer); images
 * via <img>.
 */
export function VaultViewer({
  meta,
  vaultKey,
  onLongPress,
}: {
  meta: VaultMeta;
  vaultKey: CryptoKey;
  onLongPress: () => void;
}) {
  const t = useT();
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    (async () => {
      try {
        const plain = await decrypt(vaultKey, meta.encryptedBlob, meta.iv);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(new Blob([plain], { type: meta.mimeType }));
        setUrl(objectUrl);
      } catch (err) {
        log.error("vault: decrypt for view failed", err); // never logs plaintext
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [meta.encryptedBlob, meta.iv, meta.mimeType, vaultKey]);

  const longPress = {
    onPointerDown: () => {
      pressTimer.current = setTimeout(onLongPress, 500);
    },
    onPointerUp: () => {
      if (pressTimer.current) clearTimeout(pressTimer.current);
    },
    onPointerLeave: () => {
      if (pressTimer.current) clearTimeout(pressTimer.current);
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      onLongPress();
    },
  };

  if (failed) {
    return (
      <Centered>
        <AlertTriangle className="h-8 w-8 text-amber-500" aria-hidden />
        <p className="text-zinc-300">{t("vault.decryptFailed")}</p>
      </Centered>
    );
  }

  if (!url) {
    return (
      <Centered>
        <Loader2 className="h-7 w-7 animate-spin text-zinc-400" aria-hidden />
        <p className="text-zinc-400">{t("vault.decrypting")}</p>
      </Centered>
    );
  }

  if (meta.mimeType.startsWith("image/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- in-memory blob URL, not a remote asset
      <img
        src={url}
        alt={meta.label}
        className="mx-auto max-h-full max-w-full object-contain"
        {...longPress}
      />
    );
  }

  return (
    <div className="h-full w-full" {...longPress}>
      <iframe src={url} title={meta.label} className="h-full w-full border-0" />
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      {children}
    </div>
  );
}
