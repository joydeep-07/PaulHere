import type { Metadata } from "next";
import PortfolioChatExperience from "@/components/chatbot/PortfolioChatExperience";

export const metadata: Metadata = {
  title: "Paul's Assistant",
  description:
    "Ask Portfolio AI about Joydeep Paul's projects, tech stack, engineering experience, and collaboration.",
};

export default function ChatPage() {
  return <PortfolioChatExperience variant="fullpage" />;
}
