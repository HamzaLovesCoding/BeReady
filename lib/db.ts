import Dexie, { type EntityTable } from "dexie";

// ── Types ────────────────────────────────────────────────────────────────────

export type ChecklistProgress = {
  id?: number;
  itemId: string;         // matches data/checklist.json id
  category: string;
  completed: boolean;
  completedAt?: string;
  notes?: string;
};

export type VaultMeta = {
  id?: number;
  docType: string;        // category: "passport" | "insurance" | "id" | "other"
  label: string;          // display name / original filename
  mimeType: string;       // e.g. "application/pdf", "image/jpeg"
  size: number;           // plaintext size in bytes
  encryptedBlob: ArrayBuffer;
  iv: Uint8Array<ArrayBuffer>;
  createdAt: string;
  updatedAt: string;
};

/**
 * Singleton record holding the AES-256 master key wrapped at rest. The raw key is
 * never stored — only its ciphertext, encrypted with a passphrase-derived KEK.
 * `credentialId` (if present) gates unlock behind a WebAuthn / biometric assertion.
 */
export type VaultKeyRecord = {
  id: string;                      // always "primary"
  wrappedKey: ArrayBuffer;         // AES-GCM ciphertext of the master key's raw bytes
  wrapIv: Uint8Array<ArrayBuffer>; // IV used to wrap the master key
  salt: Uint8Array<ArrayBuffer>;   // PBKDF2 salt for the passphrase KEK
  credentialId: ArrayBuffer | null;

  // Legacy access: a SECOND wrapping of the same master key, derived from a
  // 24-char recovery code. Null/absent until the owner sets up legacy access.
  // These are non-indexed, so no Dexie schema bump is needed to add them.
  recoveryWrappedKey?: ArrayBuffer | null;
  recoverySalt?: Uint8Array<ArrayBuffer> | null;
  recoveryIv?: Uint8Array<ArrayBuffer> | null;
  recoverySetUpAt?: number | null; // unix ms when the current recovery code was created
};

/** Decrypted shape of the owner's estate / legal contact. All fields optional. */
export type LegacyInfo = {
  contactName?: string;   // lawyer / executor name
  firm?: string;          // law firm or organization
  phone?: string;
  email?: string;
  notes?: string;         // free text: account locations, instructions, "other stuff"
};

/**
 * Singleton record holding the owner's estate-contact info, shown to whoever
 * recovers the vault with the recovery code. Encrypted with the master key — the
 * same way documents are — so it never sits in plaintext at rest.
 */
export type LegacyInfoRecord = {
  id: string;                      // always "primary"
  encryptedBlob: ArrayBuffer;      // AES-GCM ciphertext of the JSON-encoded LegacyInfo
  iv: Uint8Array<ArrayBuffer>;
  updatedAt: string;
};

export type AlertsCache = {
  id: string;             // NWS alert ID (primary key)
  type: string;
  event: string;
  severity: "Extreme" | "Severe" | "Moderate" | "Minor" | "Unknown";
  headline: string;
  description: string;
  instruction: string;
  area: string;
  effective: string;
  expires: string;
  read: boolean;
  cachedAt: string;       // ISO timestamp of the fetch that produced this row
};

export type SosContact = {
  id?: number;
  name: string;
  phone: string;
  relation?: string;
  priority: number;
  createdAt: string;
};

/**
 * Generic key→value store backing the Dexie-persisted location store (zustand
 * persist writes its JSON blob here). Lets the user's location override survive
 * reloads without a backend.
 */
export type AppStateRecord = {
  key: string;
  value: string;
};

// ── Schema ───────────────────────────────────────────────────────────────────

class BeReadyDb extends Dexie {
  checklistProgress!: EntityTable<ChecklistProgress, "id">;
  vaultMeta!: EntityTable<VaultMeta, "id">;
  vaultKey!: EntityTable<VaultKeyRecord, "id">;
  legacyInfo!: EntityTable<LegacyInfoRecord, "id">;
  alertsCache!: EntityTable<AlertsCache, "id">;
  sosContacts!: EntityTable<SosContact, "id">;
  appState!: EntityTable<AppStateRecord, "key">;

  constructor() {
    super("beready");

    this.version(1).stores({
      checklistProgress: "++id, &itemId, category, completed",
      vaultMeta: "++id, docType, createdAt",
      alertsCache: "&id, severity, effective, read",
      sosContacts: "++id, priority",
    });

    // v2 adds the wrapped-master-key store. Unchanged stores carry forward.
    this.version(2).stores({
      vaultKey: "id",
    });

    // v3 adds a generic key/value store backing the Dexie-persisted location store.
    this.version(3).stores({
      appState: "key",
    });

    // v4 adds the encrypted estate-contact store for legacy access.
    this.version(4).stores({
      legacyInfo: "id",
    });
  }
}

export const db = new BeReadyDb();

// ── Vault key record helpers ──────────────────────────────────────────────────

export async function vaultExists(): Promise<boolean> {
  return (await db.vaultKey.count()) > 0;
}

export async function getVaultKeyRecord(): Promise<VaultKeyRecord | undefined> {
  return db.vaultKey.get("primary");
}

export async function saveVaultKeyRecord(record: VaultKeyRecord): Promise<void> {
  await db.vaultKey.put(record);
}

// ── Legacy / recovery wrapping helpers ─────────────────────────────────────────

/** Persist the recovery-code wrapping onto the singleton vault record. */
export async function saveRecoveryWrap(input: {
  recoveryWrappedKey: ArrayBuffer;
  recoverySalt: Uint8Array<ArrayBuffer>;
  recoveryIv: Uint8Array<ArrayBuffer>;
  recoverySetUpAt: number;
}): Promise<void> {
  await db.vaultKey.update("primary", input);
}

/** Drop the recovery wrapping so no one can recover the vault with the old code. */
export async function clearRecoveryWrap(): Promise<void> {
  await db.vaultKey.update("primary", {
    recoveryWrappedKey: null,
    recoverySalt: null,
    recoveryIv: null,
    recoverySetUpAt: null,
  });
}

export async function getRecoveryStatus(): Promise<{
  isSetUp: boolean;
  setUpAt: number | null;
}> {
  const record = await getVaultKeyRecord();
  return {
    isSetUp: !!record?.recoveryWrappedKey,
    setUpAt: record?.recoverySetUpAt ?? null,
  };
}

// ── Legacy estate-contact helpers ──────────────────────────────────────────────

export async function getLegacyInfoRecord(): Promise<LegacyInfoRecord | undefined> {
  return db.legacyInfo.get("primary");
}

export async function saveLegacyInfoRecord(record: LegacyInfoRecord): Promise<void> {
  await db.legacyInfo.put(record);
}

export async function deleteLegacyInfoRecord(): Promise<void> {
  await db.legacyInfo.delete("primary");
}

// ── Vault document helpers ────────────────────────────────────────────────────

export async function listVaultDocs(): Promise<VaultMeta[]> {
  return db.vaultMeta.orderBy("createdAt").reverse().toArray();
}

export async function getVaultDoc(id: number): Promise<VaultMeta | undefined> {
  return db.vaultMeta.get(id);
}

export async function addVaultDoc(doc: Omit<VaultMeta, "id">): Promise<number> {
  // id is auto-incremented, so the key is always a number at runtime; Dexie types
  // .add() as number | undefined because the "id" prop is optional on the type.
  return db.vaultMeta.add(doc as VaultMeta) as Promise<number>;
}

export async function renameVaultDoc(id: number, label: string): Promise<void> {
  await db.vaultMeta.update(id, { label, updatedAt: new Date().toISOString() });
}

export async function deleteVaultDoc(id: number): Promise<void> {
  await db.vaultMeta.delete(id);
}

// ── SOS contact helpers ───────────────────────────────────────────────────────

export async function listSosContacts(): Promise<SosContact[]> {
  return db.sosContacts.orderBy("priority").toArray();
}

export async function countSosContacts(): Promise<number> {
  return db.sosContacts.count();
}

export async function addSosContact(input: {
  name: string;
  phone: string;
  relation?: string;
}): Promise<number> {
  // New contacts append to the end of the priority order.
  const priority = await db.sosContacts.count();
  const contact: Omit<SosContact, "id"> = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    relation: input.relation?.trim() || undefined,
    priority,
    createdAt: new Date().toISOString(),
  };
  return db.sosContacts.add(contact as SosContact) as Promise<number>;
}

export async function updateSosContact(
  id: number,
  patch: Partial<Pick<SosContact, "name" | "phone" | "relation">>
): Promise<void> {
  await db.sosContacts.update(id, patch);
}

export async function deleteSosContact(id: number): Promise<void> {
  await db.sosContacts.delete(id);
}
