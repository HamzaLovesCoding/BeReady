"use client";

import { useEffect, useState } from "react";
import { Fingerprint, KeyRound, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVaultStore } from "@/stores/vault";
import { isPasskeySupported } from "@/lib/crypto";

/**
 * Gate rendered until the master key is in memory. Handles first-launch setup and
 * returning unlock. A passphrase always does the crypto; a passkey (if enrolled)
 * adds a biometric gate. Users without biometrics are never dead-ended.
 */
export function VaultUnlock() {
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
        <p className="text-zinc-400">Checking vault…</p>
      </Centered>
    );
  }

  const isSetup = !exists;

  async function handleSubmit() {
    setLocalError(null);
    if (isSetup) {
      if (passphrase.length < 8) {
        setLocalError("Use at least 8 characters.");
        return;
      }
      if (passphrase !== confirm) {
        setLocalError("Passphrases do not match.");
        return;
      }
      await setup(passphrase, passkeyOk && enrollPasskey);
    } else {
      if (!passphrase) {
        setLocalError("Enter your passphrase.");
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
            {isSetup ? "Secure your vault" : "Vault locked"}
          </h1>
          <p className="text-base text-zinc-400">
            {isSetup
              ? "Documents are encrypted on this device and never leave it."
              : "Enter your passphrase to decrypt your documents."}
          </p>
        </div>

        <div className="space-y-3">
          <Field
            label="Passphrase"
            value={passphrase}
            onChange={setPassphrase}
            onEnter={isSetup ? undefined : handleSubmit}
          />
          {isSetup && (
            <Field
              label="Confirm passphrase"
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
                Require Face ID / fingerprint to unlock
              </span>
            </label>
          )}

          <Button onClick={handleSubmit} disabled={busy} className="w-full">
            <KeyRound className="h-5 w-5" aria-hidden />
            {busy
              ? isSetup
                ? "Creating…"
                : "Unlocking…"
              : isSetup
                ? "Create vault"
                : "Unlock"}
          </Button>

          {isSetup && (
            <p className="flex items-start gap-2 text-xs text-amber-500">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              There is no recovery. If you forget this passphrase, your documents
              cannot be decrypted.
            </p>
          )}
        </div>

        {(localError || error) && (
          <p role="alert" className="text-center text-sm text-red-400">
            {localError ?? error}
          </p>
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
