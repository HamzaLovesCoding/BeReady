"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Printer, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { log } from "@/lib/log";
import { useT } from "@/lib/i18n";

/**
 * One-time reveal of a freshly generated recovery code. The code is held only in
 * this component's props (in memory) and is never persisted or logged. The parent
 * drops it from state once the user confirms they've saved it.
 */
export function RecoveryCodeReveal({
  code,
  onConfirm,
}: {
  code: string;
  onConfirm: () => void;
}) {
  const t = useT();
  const [copied, setCopied] = useState<"code" | "message" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const shareMessage = t("reveal.letter", { code });

  async function copy(text: string, which: "code" | "message") {
    setActionError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      window.setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      log.warn("recovery: clipboard copy failed", err); // err carries no secret
      setActionError(t("reveal.errCopy"));
    }
  }

  function print() {
    setActionError(null);
    try {
      window.print();
    } catch (err) {
      log.warn("recovery: print failed", err);
      setActionError(t("reveal.errPrint"));
    }
  }

  return (
    <div className="space-y-5">
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-amber-900/50 bg-amber-950/40 p-4"
      >
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden />
        <p className="text-sm font-medium text-amber-200">
          {t("reveal.warning")}
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <p
          className="select-all text-center font-mono text-3xl tracking-wider text-zinc-50"
          aria-label={t("reveal.ariaCode", { code: code.split("").join(" ") })}
        >
          {code}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="outline"
          onClick={() => copy(code, "code")}
          className="w-full text-sm"
        >
          {copied === "code" ? (
            <Check className="h-5 w-5" aria-hidden />
          ) : (
            <Copy className="h-5 w-5" aria-hidden />
          )}
          {copied === "code" ? t("reveal.copied") : t("reveal.copy")}
        </Button>
        <Button variant="outline" onClick={print} className="w-full text-sm">
          <Printer className="h-5 w-5" aria-hidden />
          {t("reveal.print")}
        </Button>
        <Button onClick={onConfirm} className="w-full text-sm">
          <Check className="h-5 w-5" aria-hidden />
          {t("reveal.saved")}
        </Button>
      </div>

      {actionError && (
        <p role="alert" className="text-center text-sm text-red-400">
          {actionError}
        </p>
      )}

      <details className="group rounded-xl border border-zinc-800 bg-zinc-900">
        <summary className="flex cursor-pointer items-center justify-between gap-2 p-4 text-sm font-semibold text-zinc-200 [&::-webkit-details-marker]:hidden">
          {t("reveal.lawyerSection")}
          <ChevronDown
            className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="space-y-3 border-t border-zinc-800 p-4">
          <p className="text-xs text-zinc-500">
            {t("reveal.lawyerNote")}
          </p>
          <p className="whitespace-pre-wrap rounded-lg bg-zinc-800 p-3 text-sm leading-relaxed text-zinc-300">
            {shareMessage}
          </p>
          <Button
            variant="outline"
            onClick={() => copy(shareMessage, "message")}
            className="w-full text-sm"
          >
            {copied === "message" ? (
              <Check className="h-5 w-5" aria-hidden />
            ) : (
              <Copy className="h-5 w-5" aria-hidden />
            )}
            {copied === "message" ? t("reveal.copied") : t("reveal.copyLetter")}
          </Button>
        </div>
      </details>
    </div>
  );
}
