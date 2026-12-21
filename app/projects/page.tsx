import Projects from "@/components/pages/Projects";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paul's Project",
  description: "Explore projects built by Paul.",
};

export default function ProjectsPage() {
  return <Projects />;
}
