import type { Metadata } from "next";

import { VaultRecover } from "@/components/features/vault-recover";

export const metadata: Metadata = { title: "Legacy Access" };

export default function VaultRecoverPage() {
  return <VaultRecover />;
}
