import type { Metadata } from "next";

import { LibraryIndex } from "@/components/features/library-index";

export const metadata: Metadata = { title: "Library" };

export default function LibraryPage() {
  return <LibraryIndex />;
}
