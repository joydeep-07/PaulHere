import Projects from "@/components/Projects";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | Paul",
  description: "Explore projects built by Paul.",
};

export default function ProjectsPage() {
  return <Projects />;
}
