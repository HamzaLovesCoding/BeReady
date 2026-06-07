"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Fingerprint, KeyRound, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVaultStore } from "@/stores/vault";
import { isPasskeySupported } from "@/lib/crypto";
import { useT } from "@/lib/i18n";

/**
 * Gate rendered until the master key is in memory. Handles first-launch setup and
 * returning unlock. A passphrase always does the crypto; a passkey (if enrolled)
 * adds a biometric gate. Users without biometrics are never dead-ended.
 */
export function VaultUnlock() {
  const t = useT();
  const { exists, busy, error, checkExists, setup, unlock } = useVaultStore();
  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [enrollPasskey, setEnrollPasskey] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);
  const passkeyOk = isPasskeySupported();

  useEffect(() => {
    void checkExists();
  }, [checkExists]);

  if (exists === null) {
    return (
      <Centered>
        <p className="text-zinc-400">{t("vault.checking")}</p>
      </Centered>
    );
  }

  const isSetup = !exists;

  async function handleSubmit() {
    setLocalError(null);
    if (isSetup) {
      if (passphrase.length < 8) {
        setLocalError("vault.errMinChars");
        return;
      }
      if (passphrase !== confirm) {
        setLocalError("vault.errNoMatch");
        return;
      }
      await setup(passphrase, passkeyOk && enrollPasskey);
    } else {
      if (!passphrase) {
        setLocalError("vault.errEnterPass");
        return;
      }
      await unlock(passphrase);
    }
    setPassphrase("");
    setConfirm("");
  }

  return (
    <Centered>
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-950">
            <Lock className="h-7 w-7 text-amber-400" aria-hidden />
          </div>
          <h1 className="text-2xl font-bold text-zinc-50">
            {isSetup ? t("vault.secureTitle") : t("vault.lockedTitle")}
          </h1>
          <p className="text-base text-zinc-400">
            {isSetup ? t("vault.setupSubtitle") : t("vault.unlockSubtitle")}
          </p>
        </div>

        <div className="space-y-3">
          <Field
            label={t("vault.passphrase")}
            value={passphrase}
            onChange={setPassphrase}
            onEnter={isSetup ? undefined : handleSubmit}
          />
          {isSetup && (
            <Field
              label={t("vault.confirmPassphrase")}
              value={confirm}
              onChange={setConfirm}
              onEnter={handleSubmit}
            />
          )}

          {isSetup && passkeyOk && (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
              <input
                type="checkbox"
                checked={enrollPasskey}
                onChange={(e) => setEnrollPasskey(e.target.checked)}
                className="h-5 w-5 accent-amber-500"
              />
              <span className="flex items-center gap-2 text-sm text-zinc-300">
                <Fingerprint className="h-4 w-4 text-zinc-400" aria-hidden />
                {t("vault.requireBiometric")}
              </span>
            </label>
          )}

          <Button onClick={handleSubmit} disabled={busy} className="w-full">
            <KeyRound className="h-5 w-5" aria-hidden />
            {busy
              ? isSetup
                ? t("vault.creating")
                : t("vault.unlocking")
              : isSetup
                ? t("vault.createVault")
                : t("vault.unlock")}
          </Button>

          {isSetup && (
            <p className="flex items-start gap-2 text-xs text-amber-500">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {t("vault.noRecoveryWarning")}
            </p>
          )}
        </div>

        {(localError || error) && (
          <p role="alert" className="text-center text-sm text-red-400">
            {t(localError ?? error ?? "")}
          </p>
        )}

        {!isSetup && (
          <Link
            href="/vault/recover"
            className="mt-6 block text-center text-sm text-zinc-400 hover:text-zinc-200"
          >
            {t("vault.haveRecoveryCode")}
          </Link>
        )}
      </div>
    </Centered>
  );
}

function Field({
  label,
  value,
  onChange,
  onEnter,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-zinc-400">{label}</span>
      <input
        type="password"
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) onEnter();
        }}
        className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-base text-zinc-50 focus:border-red-500 focus-visible:outline-none"
      />
    </label>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70dvh] items-center justify-center p-6">{children}</div>
  );
}
