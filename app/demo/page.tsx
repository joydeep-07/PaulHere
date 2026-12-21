import DottedGlowBackgroundDemo from "@/components/pages/dotted-glow-background-demo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dotted Glow Background Demo",
  description: "Aceternity UI Dotted Glow Background Demo",
};

export default function DemoPage() {
  return (
    <div className="flex min-h-[calc(100vh-100px)] items-center justify-center p-8 pt-28">
      <DottedGlowBackgroundDemo />
    </div>
  );
}
