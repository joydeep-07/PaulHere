import Home from "@/components/pages/Home";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home | Paul",
  description: "Welcome to Paul's personal portfolio.",
};

export default function Page() {
  return <Home />;
}
