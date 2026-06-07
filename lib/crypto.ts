"use client";

import {
  VAULT_KEY_ALGO,
  VAULT_KEY_LENGTH,
  VAULT_IV_LENGTH,
  VAULT_SALT_LENGTH,
  VAULT_PBKDF2_ITERATIONS,
  VAULT_RECOVERY_ALPHABET,
  VAULT_RECOVERY_CODE_LENGTH,
  VAULT_RECOVERY_GROUP_SIZE,
  VAULT_RECOVERY_PBKDF2_ITERATIONS,
} from "./constants";
import { log } from "./log";

// ── Key generation ────────────────────────────────────────────────────────────

export async function generateVaultKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: VAULT_KEY_ALGO, length: VAULT_KEY_LENGTH },
    true, // extractable so the master key can be wrapped at rest
    ["encrypt", "decrypt"]
  );
}

// ── Key export / import ─────────────────────────────────────────────────────────

export async function exportKey(key: CryptoKey): Promise<ArrayBuffer> {
  return crypto.subtle.exportKey("raw", key);
}

export async function importKey(rawKey: ArrayBuffer): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: VAULT_KEY_ALGO, length: VAULT_KEY_LENGTH },
    // Extractable so the in-memory master key can be re-wrapped for legacy access
    // (a second wrapping under a recovery code). The raw bytes still never leave
    // memory: they're only ever re-encrypted under a KEK before touching storage.
    true,
    ["encrypt", "decrypt"]
  );
}

// ── Encrypt / decrypt ─────────────────────────────────────────────────────────

export async function encrypt(
  key: CryptoKey,
  plaintext: ArrayBuffer
): Promise<{ ciphertext: ArrayBuffer; iv: Uint8Array<ArrayBuffer> }> {
  const iv = crypto.getRandomValues(
    new Uint8Array(VAULT_IV_LENGTH)
  ) as Uint8Array<ArrayBuffer>;
  const ciphertext = await crypto.subtle.encrypt(
    { name: VAULT_KEY_ALGO, iv },
    key,
    plaintext
  );
  return { ciphertext, iv };
}

export async function decrypt(
  key: CryptoKey,
  ciphertext: ArrayBuffer,
  iv: Uint8Array<ArrayBuffer>
): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: VAULT_KEY_ALGO, iv }, key, ciphertext);
}

// ── Text helpers ──────────────────────────────────────────────────────────────

export function encodeText(text: string): ArrayBuffer {
  return new TextEncoder().encode(text).buffer as ArrayBuffer;
}

export function decodeText(buf: ArrayBuffer): string {
  return new TextDecoder().decode(buf);
}

// ── WebAuthn passkey helpers ──────────────────────────────────────────────────

/** Cheap synchronous check used to decide whether to offer biometric enrollment. */
export function isPasskeySupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.PublicKeyCredential !== "undefined" &&
    !!navigator.credentials
  );
}

export async function createPasskeyCredential(): Promise<PublicKeyCredential | null> {
  try {
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        rp: { name: "BeReady", id: window.location.hostname },
        user: {
          id: crypto.getRandomValues(new Uint8Array(16)),
          name: "vault-owner",
          displayName: "Vault Owner",
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" }, // ES256
          { alg: -257, type: "public-key" }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred",
        },
        timeout: 60_000,
      },
    });
    return credential as PublicKeyCredential;
  } catch (err) {
    log.warn("Passkey creation failed:", err);
    return null;
  }
}

export async function assertPasskey(
  credentialId: ArrayBuffer
): Promise<PublicKeyCredential | null> {
  try {
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ id: credentialId, type: "public-key" }],
        userVerification: "required",
        timeout: 60_000,
      },
    });
    return assertion as PublicKeyCredential;
  } catch (err) {
    log.warn("Passkey assertion failed:", err);
    return null;
  }
}

// ── Passphrase key-wrapping ────────────────────────────────────────────────────
// The master key is wrapped at rest with a KEK derived from the user's passphrase
// (PBKDF2). A passkey, when enrolled, gates the unlock UI; the passphrase is what
// actually unwraps the key.

export function randomSalt(): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(
    new Uint8Array(VAULT_SALT_LENGTH)
  ) as Uint8Array<ArrayBuffer>;
}

export async function deriveKeyFromPassphrase(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encodeText(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: VAULT_PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: VAULT_KEY_ALGO, length: VAULT_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Encrypt the master key's raw bytes with the passphrase-derived KEK. */
export async function wrapVaultKey(
  masterKey: CryptoKey,
  kek: CryptoKey
): Promise<{ wrappedKey: ArrayBuffer; iv: Uint8Array<ArrayBuffer> }> {
  const raw = await exportKey(masterKey);
  const { ciphertext, iv } = await encrypt(kek, raw);
  return { wrappedKey: ciphertext, iv };
}

/** Reverse of wrapVaultKey. Throws (OperationError) on a wrong passphrase. */
export async function unwrapVaultKey(
  wrappedKey: ArrayBuffer,
  iv: Uint8Array<ArrayBuffer>,
  kek: CryptoKey
): Promise<CryptoKey> {
  const raw = await decrypt(kek, wrappedKey, iv);
  return importKey(raw); // re-imported as an in-memory key
}

// ── Legacy Vault: recovery-code key-wrapping ───────────────────────────────────
// A SECOND wrapping of the same master key, derived from a randomly generated
// 24-char recovery code. Lets a trusted person unwrap the key without the owner's
// passphrase or biometric. The recovery code itself is never stored — only the
// wrapped master key, its salt, and its IV.

/**
 * 24 random chars from VAULT_RECOVERY_ALPHABET, formatted as 6 groups of 4
 * separated by hyphens (e.g. "K3F9-A2L1-M8P3-Q7R2-T5V9-W1X8"). Uses
 * crypto.getRandomValues — never Math.random.
 */
export function generateRecoveryCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(VAULT_RECOVERY_CODE_LENGTH));
  let chars = "";
  for (let i = 0; i < bytes.length; i++) {
    chars += VAULT_RECOVERY_ALPHABET[bytes[i] % VAULT_RECOVERY_ALPHABET.length];
  }
  const groups = chars.match(new RegExp(`.{1,${VAULT_RECOVERY_GROUP_SIZE}}`, "g"));
  return groups ? groups.join("-") : chars;
}

/** Canonical form for derivation: hyphens/whitespace stripped, uppercased. */
export function normalizeRecoveryCode(code: string): string {
  return code.replace(/[\s-]/g, "").toUpperCase();
}

/** PBKDF2-SHA256 KEK from a recovery code. 300k iterations, 256-bit AES-GCM key. */
export async function deriveKekFromRecoveryCode(
  code: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encodeText(normalizeRecoveryCode(code)),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: VAULT_RECOVERY_PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: VAULT_KEY_ALGO, length: VAULT_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Encrypt the master key's raw bytes under a recovery-code-derived KEK. */
export async function wrapMasterKeyWithRecoveryCode(
  masterKey: CryptoKey,
  code: string
): Promise<{
  wrappedKey: ArrayBuffer;
  salt: Uint8Array<ArrayBuffer>;
  iv: Uint8Array<ArrayBuffer>;
}> {
  const salt = randomSalt();
  const kek = await deriveKekFromRecoveryCode(code, salt);
  const raw = await exportKey(masterKey);
  const { ciphertext, iv } = await encrypt(kek, raw);
  return { wrappedKey: ciphertext, salt, iv };
}

/** Reverse of wrapMasterKeyWithRecoveryCode. Throws (OperationError) on a wrong code. */
export async function unwrapMasterKeyWithRecoveryCode(
  wrappedKey: ArrayBuffer,
  salt: Uint8Array<ArrayBuffer>,
  iv: Uint8Array<ArrayBuffer>,
  code: string
): Promise<CryptoKey> {
  const kek = await deriveKekFromRecoveryCode(code, salt);
  const raw = await decrypt(kek, wrappedKey, iv);
  return importKey(raw);
}
