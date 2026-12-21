import Contacts from "@/components/pages/Contacts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Paul",
  description: "Get in touch with Paul.",
};

export default function ContactPage() {
  return <Contacts />;
}
