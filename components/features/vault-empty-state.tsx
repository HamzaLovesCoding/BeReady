import { FileText, HeartPulse, Pill, ShieldCheck } from "lucide-react";

const SUGGESTIONS = [
  { icon: ShieldCheck, label: "IDs & passports", hint: "Driver's license, passport, birth certificate" },
  { icon: FileText, label: "Insurance cards", hint: "Health, auto, home/renter policies" },
  { icon: Pill, label: "Prescriptions", hint: "Medication lists, dosages, pharmacy info" },
  { icon: HeartPulse, label: "Medical records", hint: "Allergies, conditions, doctor contacts" },
];

/** Shown when the unlocked vault has no documents yet. */
export function VaultEmptyState() {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h2 className="text-xl font-bold">Your vault is empty</h2>
      <p className="mt-2 text-base text-zinc-400">
        Store the documents you would need in an evacuation. Everything is encrypted
        on this device — nothing is uploaded.
      </p>
      <ul className="mt-6 space-y-3 text-left">
        {SUGGESTIONS.map(({ icon: Icon, label, hint }) => (
          <li
            key={label}
            className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-zinc-300" aria-hidden />
            <div>
              <p className="font-semibold text-zinc-50">{label}</p>
              <p className="text-sm text-zinc-400">{hint}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
