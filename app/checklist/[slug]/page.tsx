import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ALL_CATEGORIES } from "@/stores/preparedness";
import { ChecklistDetail } from "@/components/features/checklist-detail";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return ALL_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const cat = ALL_CATEGORIES.find((c) => c.slug === params.slug);
  return { title: cat?.name ?? "Checklist" };
}

export default function ChecklistCategoryPage({ params }: Props) {
  const cat = ALL_CATEGORIES.find((c) => c.slug === params.slug);
  if (!cat) notFound();
  return <ChecklistDetail slug={cat.slug} />;
}
