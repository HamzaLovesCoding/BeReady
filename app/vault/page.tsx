import type { Metadata } from "next";

import { VaultIndex } from "@/components/features/vault-index";

export const metadata: Metadata = { title: "Document Vault" };

export default function VaultPage() {
  return <VaultIndex />;
}
