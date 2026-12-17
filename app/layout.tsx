import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import Navbar from "@/components/Navbar";
import StoreProvider from "@/store/StoreProvider";
import Lenis from "@/components/Lenis";
import "./globals.css";
import Footer from "@/components/sections/Footer";
import PortfolioChatbot from "@/components/chatbot/PortfolioChatbot";
import GradientTop from "@/components/banner/GradientTop";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const genos = localFont({
  src: "../public/genos.ttf",
  variable: "--font-genos",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Paul",
    default: "Paul | Portfolio",
  },
  description: "Personal website and portfolio of Paul",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${genos.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-200">
        <StoreProvider>
          <Lenis>
            <GradientTop />
            <Navbar />
            <main className="flex-1 flex flex-col">{children}</main>
            <Footer/>
            <PortfolioChatbot />
          </Lenis>
        </StoreProvider>
      </body>
    </html>
  );
}
