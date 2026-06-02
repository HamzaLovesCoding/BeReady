import type { Metadata } from "next";

import { ChecklistList } from "@/components/features/checklist-list";

export const metadata: Metadata = { title: "Checklist" };

export default function ChecklistPage() {
  return <ChecklistList />;
}
