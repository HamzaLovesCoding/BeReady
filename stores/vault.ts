import { create } from "zustand";
import {
  generateVaultKey,
  randomSalt,
  deriveKeyFromPassphrase,
  wrapVaultKey,
  unwrapVaultKey,
  createPasskeyCredential,
  assertPasskey,
} from "@/lib/crypto";
import {
  vaultExists,
  getVaultKeyRecord,
  saveVaultKeyRecord,
} from "@/lib/db";
import { log } from "@/lib/log";

/**
 * Vault unlock state + orchestration.
 *
 * Security model ("passkey gate + passphrase"):
 *  - The AES-256 master key is wrapped at rest with a passphrase-derived KEK
 *    (PBKDF2). The passphrase is what cryptographically unlocks the key.
 *  - If a passkey is enrolled, a WebAuthn assertion (Face ID / fingerprint / PIN)
 *    gates the unlock UI before the passphrase is accepted.
 *  - The unwrapped key lives only here, in memory. It is never persisted or logged.
 */
type VaultStore = {
  unlocked: boolean;
  key: CryptoKey | null;
  error: string | null;
  busy: boolean;
  exists: boolean | null; // null = not yet checked

  checkExists: () => Promise<void>;
  setup: (passphrase: string, enrollPasskey: boolean) => Promise<boolean>;
  unlock: (passphrase: string) => Promise<boolean>;
  lock: () => void;
  setError: (msg: string | null) => void;
};

export const useVaultStore = create<VaultStore>((set) => ({
  unlocked: false,
  key: null,
  error: null,
  busy: false,
  exists: null,

  checkExists: async () => {
    try {
      set({ exists: await vaultExists() });
    } catch (err) {
      log.error("vault: existence check failed", err);
      set({ exists: false, error: "Vault storage is unavailable on this device." });
    }
  },

  setup: async (passphrase, enrollPasskey) => {
    set({ busy: true, error: null });
    try {
      const masterKey = await generateVaultKey();
      const salt = randomSalt();
      const kek = await deriveKeyFromPassphrase(passphrase, salt);
      const { wrappedKey, iv } = await wrapVaultKey(masterKey, kek);

      // Optional biometric gate. If enrollment is cancelled/unsupported, fall back
      // to passphrase-only rather than dead-ending the user.
      let credentialId: ArrayBuffer | null = null;
      if (enrollPasskey) {
        const cred = await createPasskeyCredential();
        credentialId = cred?.rawId ?? null;
      }

      await saveVaultKeyRecord({
        id: "primary",
        wrappedKey,
        wrapIv: iv,
        salt,
        credentialId,
      });

      set({ unlocked: true, key: masterKey, exists: true, busy: false });
      return true;
    } catch (err) {
      log.error("vault: setup failed", err);
      set({ busy: false, error: "Could not create the vault. Please try again." });
      return false;
    }
  },

  unlock: async (passphrase) => {
    set({ busy: true, error: null });
    try {
      const record = await getVaultKeyRecord();
      if (!record) throw new Error("no-vault");

      // Biometric gate first, if one was enrolled.
      if (record.credentialId) {
        const assertion = await assertPasskey(record.credentialId);
        if (!assertion) {
          set({ busy: false, error: "Biometric verification was cancelled or failed." });
          return false;
        }
      }

      const kek = await deriveKeyFromPassphrase(passphrase, record.salt);
      // Throws OperationError if the passphrase is wrong (GCM auth tag mismatch).
      const key = await unwrapVaultKey(record.wrappedKey, record.wrapIv, kek);

      set({ unlocked: true, key, busy: false });
      return true;
    } catch (err) {
      const wrongPass =
        err instanceof DOMException && err.name === "OperationError";
      set({
        busy: false,
        error: wrongPass ? "Incorrect passphrase." : "Could not unlock the vault.",
      });
      return false;
    }
  },

  lock: () => set({ unlocked: false, key: null, error: null }),

  setError: (error) => set({ error }),
}));
