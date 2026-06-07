import type { Metadata } from "next";

import { LegacyAccess } from "@/components/features/legacy-access";

export const metadata: Metadata = { title: "Legacy Access" };

export default function LegacyAccessPage() {
  return <LegacyAccess />;
}
