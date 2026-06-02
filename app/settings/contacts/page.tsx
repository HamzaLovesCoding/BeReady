import type { Metadata } from "next";
import { ContactsManager } from "@/components/features/contacts-manager";

export const metadata: Metadata = { title: "Emergency Contacts" };

export default function ContactsPage() {
  return <ContactsManager />;
}
