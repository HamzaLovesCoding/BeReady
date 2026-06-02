import type { Metadata } from "next";

import { VaultDetail } from "@/components/features/vault-detail";

export const metadata: Metadata = { title: "Document" };

export default function VaultDocumentPage({ params }: { params: { id: string } }) {
  return <VaultDetail id={Number(params.id)} />;
}
