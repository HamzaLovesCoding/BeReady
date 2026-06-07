import { create } from "zustand";
import {
  generateVaultKey,
  randomSalt,
  deriveKeyFromPassphrase,
  wrapVaultKey,
  unwrapVaultKey,
  createPasskeyCredential,
  assertPasskey,
  wrapMasterKeyWithRecoveryCode,
  unwrapMasterKeyWithRecoveryCode,
  encrypt,
  decrypt,
  encodeText,
  decodeText,
} from "@/lib/crypto";
import {
  vaultExists,
  getVaultKeyRecord,
  saveVaultKeyRecord,
  saveRecoveryWrap,
  clearRecoveryWrap,
  getRecoveryStatus,
  getLegacyInfoRecord,
  saveLegacyInfoRecord,
  deleteLegacyInfoRecord,
  type LegacyInfo,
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

  // Legacy access (recovery code). Reflects whether a recovery wrapping is stored.
  isRecoverySetUp: boolean;
  recoverySetUpAt: number | null;

  // How the current session was unlocked, so the UI can surface the estate-contact
  // panel to a trustee who arrived via recovery code. Null while locked.
  unlockMethod: "passphrase" | "recovery" | null;
  // Decrypted estate-contact info, loaded after unlock. Never persisted in plaintext.
  legacyInfo: LegacyInfo | null;

  checkExists: () => Promise<void>;
  setup: (passphrase: string, enrollPasskey: boolean) => Promise<boolean>;
  unlock: (passphrase: string) => Promise<boolean>;
  lock: () => void;
  setError: (msg: string | null) => void;

  refreshRecoveryStatus: () => Promise<void>;
  setupRecovery: (code: string, masterKey: CryptoKey) => Promise<boolean>;
  removeRecovery: () => Promise<boolean>;
  unlockWithRecoveryCode: (code: string) => Promise<boolean>;

  loadLegacyInfo: () => Promise<void>;
  saveLegacyInfo: (info: LegacyInfo) => Promise<boolean>;
  removeLegacyInfo: () => Promise<boolean>;
};

export const useVaultStore = create<VaultStore>((set, get) => ({
  unlocked: false,
  key: null,
  error: null,
  busy: false,
  exists: null,
  isRecoverySetUp: false,
  recoverySetUpAt: null,
  unlockMethod: null,
  legacyInfo: null,

  checkExists: async () => {
    try {
      set({ exists: await vaultExists() });
    } catch (err) {
      log.error("vault: existence check failed", err);
      set({ exists: false, error: "vault.err.storageUnavailable" });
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

      set({
        unlocked: true,
        key: masterKey,
        exists: true,
        busy: false,
        unlockMethod: "passphrase",
      });
      return true;
    } catch (err) {
      log.error("vault: setup failed", err);
      set({ busy: false, error: "vault.err.createFailed" });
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
          set({ busy: false, error: "vault.err.biometricFailed" });
          return false;
        }
      }

      const kek = await deriveKeyFromPassphrase(passphrase, record.salt);
      // Throws OperationError if the passphrase is wrong (GCM auth tag mismatch).
      const key = await unwrapVaultKey(record.wrappedKey, record.wrapIv, kek);

      set({ unlocked: true, key, busy: false, unlockMethod: "passphrase" });
      return true;
    } catch (err) {
      const wrongPass =
        err instanceof DOMException && err.name === "OperationError";
      set({
        busy: false,
        error: wrongPass ? "vault.err.incorrectPass" : "vault.err.unlockFailed",
      });
      return false;
    }
  },

  lock: () =>
    set({ unlocked: false, key: null, error: null, unlockMethod: null, legacyInfo: null }),

  setError: (error) => set({ error }),

  // ── Legacy access ────────────────────────────────────────────────────────────

  refreshRecoveryStatus: async () => {
    try {
      const { isSetUp, setUpAt } = await getRecoveryStatus();
      set({ isRecoverySetUp: isSetUp, recoverySetUpAt: setUpAt });
    } catch (err) {
      log.error("vault: recovery status check failed", err);
    }
  },

  // Wraps the in-memory master key a second time, under the given recovery code.
  // Requires an unlocked vault (the master key must already be in memory).
  setupRecovery: async (code, masterKey) => {
    set({ busy: true, error: null });
    try {
      const { wrappedKey, salt, iv } = await wrapMasterKeyWithRecoveryCode(
        masterKey,
        code
      );
      const setUpAt = Date.now();
      await saveRecoveryWrap({
        recoveryWrappedKey: wrappedKey,
        recoverySalt: salt,
        recoveryIv: iv,
        recoverySetUpAt: setUpAt,
      });
      set({ isRecoverySetUp: true, recoverySetUpAt: setUpAt, busy: false });
      return true;
    } catch (err) {
      // Never log the recovery code or derived material.
      log.error("vault: recovery setup failed", err);
      set({ busy: false, error: "legacy.errSetupFailed" });
      return false;
    }
  },

  removeRecovery: async () => {
    set({ busy: true, error: null });
    try {
      await clearRecoveryWrap();
      set({ isRecoverySetUp: false, recoverySetUpAt: null, busy: false });
      return true;
    } catch (err) {
      log.error("vault: recovery removal failed", err);
      set({ busy: false, error: "vault.err.legacyRemoveFailed" });
      return false;
    }
  },

  // Trustee path: unwrap the master key with the recovery code only — no biometric
  // and no passphrase, since the trustee is on a different device.
  unlockWithRecoveryCode: async (code) => {
    set({ busy: true, error: null });
    try {
      const record = await getVaultKeyRecord();
      if (
        !record?.recoveryWrappedKey ||
        !record.recoverySalt ||
        !record.recoveryIv
      ) {
        throw new Error("no-recovery");
      }
      // Throws OperationError if the code is wrong (GCM auth tag mismatch).
      const key = await unwrapMasterKeyWithRecoveryCode(
        record.recoveryWrappedKey,
        record.recoverySalt,
        record.recoveryIv,
        code
      );
      set({ unlocked: true, key, busy: false, unlockMethod: "recovery" });
      return true;
    } catch (err) {
      // Error message intentionally omits the code and any derived material.
      const noRecovery = err instanceof Error && err.message === "no-recovery";
      set({
        busy: false,
        error: noRecovery ? "vault.err.noRecovery" : "vault.err.codeWrong",
      });
      return false;
    }
  },

  // ── Estate-contact info (encrypted with the master key) ──────────────────────

  loadLegacyInfo: async () => {
    try {
      const key = get().key;
      if (!key) return;
      const record = await getLegacyInfoRecord();
      if (!record) {
        set({ legacyInfo: null });
        return;
      }
      const plain = await decrypt(key, record.encryptedBlob, record.iv);
      // Decrypted contents are never logged.
      set({ legacyInfo: JSON.parse(decodeText(plain)) as LegacyInfo });
    } catch (err) {
      log.error("vault: legacy info load failed", err);
    }
  },

  saveLegacyInfo: async (info) => {
    set({ busy: true, error: null });
    try {
      const key = get().key;
      if (!key) throw new Error("locked");
      const { ciphertext, iv } = await encrypt(key, encodeText(JSON.stringify(info)));
      await saveLegacyInfoRecord({
        id: "primary",
        encryptedBlob: ciphertext,
        iv,
        updatedAt: new Date().toISOString(),
      });
      set({ legacyInfo: info, busy: false });
      return true;
    } catch (err) {
      log.error("vault: legacy info save failed", err); // never logs the contents
      set({ busy: false, error: "vault.err.contactSaveFailed" });
      return false;
    }
  },

  removeLegacyInfo: async () => {
    set({ busy: true, error: null });
    try {
      await deleteLegacyInfoRecord();
      set({ legacyInfo: null, busy: false });
      return true;
    } catch (err) {
      log.error("vault: legacy info removal failed", err);
      set({ busy: false, error: "vault.err.contactRemoveFailed" });
      return false;
    }
  },
}));
