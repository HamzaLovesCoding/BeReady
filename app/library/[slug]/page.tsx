import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LIBRARY_ENTRIES, getLibraryEntry } from "@/lib/library";
import { LibraryDetail } from "@/components/features/library-detail";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return LIBRARY_ENTRIES.map((entry) => ({ slug: entry.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const entry = getLibraryEntry(params.slug);
  return { title: entry?.title ?? "Library" };
}

export default function LibraryEntryPage({ params }: Props) {
  const entry = getLibraryEntry(params.slug);
  if (!entry) notFound();
  return <LibraryDetail id={entry.id} />;
}
