"use client";

import { Building2, Mail, Phone, Scale } from "lucide-react";
import type { LegacyInfo } from "@/lib/db";
import { useT } from "@/lib/i18n";

/**
 * Read-only estate-contact panel surfaced to a trustee who unlocked the vault with
 * a recovery code. Points them to the owner's lawyer/executor for the rest of the
 * owner's personal information. Phone/email use OS handoffs (tel:/mailto:).
 */
export function LegacyContactCard({ info }: { info: LegacyInfo }) {
  const t = useT();
  const hasAny =
    info.contactName || info.firm || info.phone || info.email || info.notes;
  if (!hasAny) return null;

  return (
    <section
      aria-label={t("lcc.title")}
      className="rounded-xl border border-blue-900/50 bg-blue-950/40 p-4"
    >
      <div className="flex items-center gap-2 text-blue-200">
        <Scale className="h-5 w-5 shrink-0" aria-hidden />
        <h2 className="text-sm font-semibold">{t("lcc.title")}</h2>
      </div>
      <p className="mt-2 text-sm text-blue-100/80">
        {t("lcc.desc")}
      </p>

      <dl className="mt-3 space-y-2">
        {info.contactName && <Row icon={Scale} label={t("lcc.contact")} value={info.contactName} />}
        {info.firm && <Row icon={Building2} label={t("lcc.firm")} value={info.firm} />}
        {info.phone && (
          <Row
            icon={Phone}
            label={t("lcc.phone")}
            value={info.phone}
            href={`tel:${info.phone.replace(/\s+/g, "")}`}
          />
        )}
        {info.email && (
          <Row icon={Mail} label={t("lcc.email")} value={info.email} href={`mailto:${info.email}`} />
        )}
      </dl>

      {info.notes && (
        <p className="mt-3 whitespace-pre-wrap rounded-lg bg-blue-950/50 p-3 text-sm leading-relaxed text-blue-100">
          {info.notes}
        </p>
      )}
    </section>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Scale;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" aria-hidden />
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 flex-1 break-words text-blue-50">
        {href ? (
          <a href={href} className="underline decoration-blue-400/40 underline-offset-2 hover:decoration-blue-200">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
