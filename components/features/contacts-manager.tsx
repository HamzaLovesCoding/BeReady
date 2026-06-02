"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Plus, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSosStore } from "@/stores/sos";
import { SOS_MAX_CONTACTS } from "@/lib/constants";
import {
  addSosContact,
  deleteSosContact,
  listSosContacts,
  updateSosContact,
  type SosContact,
} from "@/lib/db";
import { log } from "@/lib/log";
import { PageTransition } from "@/components/features/page-transition";

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && /^[+]?[\d\s().-]+$/.test(phone.trim());
}

export function ContactsManager() {
  const [contacts, setContacts] = useState<SosContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SosContact | "new" | null>(null);
  const loadStoreContacts = useSosStore((s) => s.loadContacts);

  async function refresh() {
    try {
      setContacts(await listSosContacts());
      void loadStoreContacts(); // keep the SOS screen's mirror in sync
    } catch (err) {
      log.error("Failed to load contacts:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete(id?: number) {
    if (id == null) return;
    try {
      await deleteSosContact(id);
      await refresh();
    } catch (err) {
      log.error("Failed to delete contact:", err);
    }
  }

  const atCapacity = contacts.length >= SOS_MAX_CONTACTS;

  return (
    <PageTransition className="mx-auto max-w-md space-y-5 px-5 pb-32 pt-8 sm:max-w-lg sm:pt-12">
      <Link
        href="/sos"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 transition-colors hover:text-zinc-200"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to SOS
      </Link>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-50">Emergency Contacts</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Texted your location when you activate SOS · {contacts.length}/
            {SOS_MAX_CONTACTS}
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          disabled={atCapacity || editing === "new"}
          className="rounded-full bg-red-600 p-2.5 text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:pointer-events-none disabled:opacity-40"
          aria-label="Add emergency contact"
        >
          <Plus className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {editing === "new" && (
        <ContactForm
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            await addSosContact(input);
            setEditing(null);
            await refresh();
          }}
        />
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-zinc-500">Loading…</p>
      ) : contacts.length === 0 && editing !== "new" ? (
        <EmptyState />
      ) : (
        <ul className="space-y-2">
          {contacts.map((c) =>
            editing !== "new" && typeof editing === "object" && editing?.id === c.id ? (
              <li key={c.id}>
                <ContactForm
                  initial={c}
                  onCancel={() => setEditing(null)}
                  onSave={async (input) => {
                    if (c.id != null) await updateSosContact(c.id, input);
                    setEditing(null);
                    await refresh();
                  }}
                />
              </li>
            ) : (
              <ContactRow
                key={c.id}
                contact={c}
                onEdit={() => setEditing(c)}
                onDelete={() => handleDelete(c.id)}
              />
            )
          )}
        </ul>
      )}

      {atCapacity && (
        <p className="text-center text-xs text-zinc-500">
          Maximum of {SOS_MAX_CONTACTS} contacts reached.
        </p>
      )}
    </PageTransition>
  );
}

function ContactRow({
  contact,
  onEdit,
  onDelete,
}: {
  contact: SosContact;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-zinc-50">{contact.name}</p>
        <p className="truncate font-mono text-sm text-zinc-400">{contact.phone}</p>
        {contact.relation && (
          <p className="truncate text-xs text-zinc-500">{contact.relation}</p>
        )}
      </div>
      <button
        onClick={onEdit}
        className="touch-target rounded-full p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
        aria-label={`Edit ${contact.name}`}
      >
        <Pencil className="h-4 w-4" aria-hidden />
      </button>
      <button
        onClick={onDelete}
        className="touch-target rounded-full p-2 text-red-400 hover:bg-red-950 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        aria-label={`Delete ${contact.name}`}
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </li>
  );
}

function ContactForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: SosContact;
  onSave: (input: { name: string; phone: string; relation?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [relation, setRelation] = useState(initial?.relation ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setError(null);
    if (!name.trim()) {
      setError("Enter a name.");
      return;
    }
    if (!isValidPhone(phone)) {
      setError("Enter a valid phone number (at least 7 digits).");
      return;
    }
    setSaving(true);
    try {
      await onSave({ name, phone, relation });
    } catch {
      setError("Could not save. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4">
      <Field label="Name" value={name} onChange={setName} autoFocus />
      <Field label="Phone" value={phone} onChange={setPhone} type="tel" />
      <Field
        label="Relationship (optional)"
        value={relation}
        onChange={setRelation}
      />
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button onClick={submit} disabled={saving} className="flex-1" size="sm">
          {saving ? "Saving…" : "Save contact"}
        </Button>
        <Button onClick={onCancel} variant="ghost" size="sm" aria-label="Cancel">
          <X className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-zinc-400">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-base text-zinc-50 focus:border-red-500 focus-visible:outline-none"
      />
    </label>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 py-12 text-zinc-600">
      <UserPlus className="h-10 w-10" aria-hidden />
      <p className="text-sm">No contacts yet</p>
      <p className="px-4 text-center text-xs text-zinc-700">
        Add at least one person who should be texted your location in an emergency.
      </p>
    </div>
  );
}
