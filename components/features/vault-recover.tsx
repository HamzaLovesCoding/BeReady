"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/features/page-transition";
import { useVaultStore } from "@/stores/vault";
import { useT } from "@/lib/i18n";
import {
  VAULT_RECOVERY_ALPHABET,
  VAULT_RECOVERY_CODE_LENGTH,
  VAULT_RECOVERY_GROUP_SIZE,
} from "@/lib/constants";

const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 60_000;
const LOCKOUT_MS = 5 * 60_000;

const GROUP_RE = new RegExp(`.{1,${VAULT_RECOVERY_GROUP_SIZE}}`, "g");

/** Keep only alphabet chars, cap length, and re-insert hyphens every 4 chars. */
function formatInput(raw: string): string {
  const chars = raw
    .toUpperCase()
    .split("")
    .filter((ch) => VAULT_RECOVERY_ALPHABET.includes(ch))
    .slice(0, VAULT_RECOVERY_CODE_LENGTH)
    .join("");
  return chars.match(GROUP_RE)?.join("-") ?? "";
}

function mmss(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Trustee recovery screen. Publicly reachable — no unlock, biometric, or passphrase
 * required. The code only ever unwraps the master key locally; it is never sent
 * anywhere. Failed attempts are rate-limited with an in-memory counter (v1).
 */
export function VaultRecover() {
  const t = useT();
  const router = useRouter();
  const unlocked = useVaultStore((s) => s.unlocked);
  const busy = useVaultStore((s) => s.busy);
  const unlockWithRecoveryCode = useVaultStore((s) => s.unlockWithRecoveryCode);

  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const failuresRef = useRef<number[]>([]);

  const charCount = value.replace(/-/g, "").length;
  const complete = charCount === VAULT_RECOVERY_CODE_LENGTH;
  const locked = lockedUntil !== null && now < lockedUntil;

  // Once unlocked (here or by a successful submit), hand off to the vault.
  useEffect(() => {
    if (unlocked) router.replace("/vault");
  }, [unlocked, router]);

  // Tick while locked so the countdown updates and the input re-enables.
  useEffect(() => {
    if (lockedUntil === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [lockedUntil]);

  // Clear the lockout once it elapses.
  useEffect(() => {
    if (lockedUntil !== null && now >= lockedUntil) {
      setLockedUntil(null);
      failuresRef.current = [];
      setError(null);
    }
  }, [now, lockedUntil]);

  async function handleSubmit() {
    if (!complete || locked || busy) return;
    setError(null);
    const ok = await unlockWithRecoveryCode(value.replace(/-/g, ""));
    if (ok) return; // the unlock effect redirects to /vault

    const ts = Date.now();
    failuresRef.current = [
      ...failuresRef.current.filter((x) => ts - x < ATTEMPT_WINDOW_MS),
      ts,
    ];
    if (failuresRef.current.length >= MAX_ATTEMPTS) {
      setLockedUntil(ts + LOCKOUT_MS);
      setNow(ts);
    } else {
      setError("recover.wrong");
    }
  }

  return (
    <PageTransition className="mx-auto flex min-h-[80dvh] max-w-md flex-col justify-center gap-6 px-5 pb-32 pt-8 sm:max-w-lg">
      <Link
        href="/vault"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("legacy.backToVault")}
      </Link>

      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-950">
          <ShieldQuestion className="h-7 w-7 text-amber-400" aria-hidden />
        </div>
        <h1 className="text-2xl font-bold text-zinc-50">{t("legacy.title")}</h1>
        <p className="text-base text-zinc-400">
          {t("recover.subtitle")}
        </p>
      </div>

      <div className="space-y-3">
        <label className="block space-y-1">
          <span className="text-sm text-zinc-400">{t("recover.codeLabel")}</span>
          <input
            value={value}
            onChange={(e) => setValue(formatInput(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            disabled={locked || busy}
            inputMode="text"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
            aria-label={t("recover.codeLabel")}
            aria-describedby="recovery-help"
            className="h-14 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-center font-mono text-lg tracking-wider text-zinc-50 placeholder:text-zinc-600 focus:border-amber-500 focus-visible:outline-none disabled:opacity-50 sm:text-xl"
          />
        </label>

        <p id="recovery-help" className="text-center text-xs text-zinc-500">
          {t("recover.charCount", { count: charCount, total: VAULT_RECOVERY_CODE_LENGTH })}
        </p>

        <Button
          onClick={handleSubmit}
          disabled={!complete || locked || busy}
          className="w-full"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <KeyRound className="h-5 w-5" aria-hidden />
          )}
          {busy ? t("recover.unlocking") : t("recover.unlockVault")}
        </Button>

        {locked && (
          <p role="alert" className="text-center text-sm text-amber-400">
            {t("recover.locked", { time: mmss(Math.ceil((lockedUntil! - now) / 1000)) })}
          </p>
        )}
        {error && !locked && (
          <p role="alert" className="text-center text-sm text-red-400">
            {t(error)}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-amber-900/50 bg-amber-950/40 p-4">
        <p className="text-sm text-amber-200">
          {t("recover.disclaimer")}
        </p>
      </div>
    </PageTransition>
  );
}
