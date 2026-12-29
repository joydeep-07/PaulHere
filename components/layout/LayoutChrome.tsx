"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import PortfolioChatbot from "@/components/chatbot/PortfolioChatbot";
import BuddyGuide from "@/components/buddy/BuddyGuide";
import BuddyPreloader from "@/components/buddy/BuddyPreloader";
import { BuddySoundPill } from "@/components/buddy/BuddyVoiceToggle";

interface LayoutChromeProps {
  children: React.ReactNode;
  footer: React.ReactNode;
}

/**
 * Renders the portfolio chrome (Navbar, Footer, floating PortfolioChatbot) on
 * standard pages while keeping `/chat` as a pure full-viewport AI experience.
 */
export default function LayoutChrome({ children, footer }: LayoutChromeProps) {
  const pathname = usePathname();
  const isStandaloneChat = pathname === "/chat";

  if (isStandaloneChat) {
    return <main className="flex flex-1 flex-col">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      {footer}
      <BuddyPreloader />
      <BuddyGuide />
      <BuddySoundPill />
      <PortfolioChatbot />
    </>
  );
}
