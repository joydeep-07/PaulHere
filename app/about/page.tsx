import About from "@/components/pages/About";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Paul",
  description: "Learn more about Paul, skills, and background.",
};

export default function AboutPage() {
  return <About />;
}
