import type { Metadata } from "next";
import { LocationSettings } from "@/components/features/location-settings";

export const metadata: Metadata = { title: "Location" };

export default function LocationPage() {
  return <LocationSettings />;
}
