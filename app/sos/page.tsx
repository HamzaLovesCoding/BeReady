import type { Metadata } from "next";
import { SosScreen } from "@/components/features/sos-screen";

export const metadata: Metadata = { title: "SOS" };

export default function SosPage() {
  return <SosScreen />;
}
