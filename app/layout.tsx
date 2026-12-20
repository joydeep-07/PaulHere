import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import StoreProvider from "@/store/StoreProvider";
import Lenis from "@/components/Lenis";
import "./globals.css";
import Footer from "@/components/sections/Footer";
import LayoutChrome from "@/components/LayoutChrome";

const roboto = localFont({
  src: "../public/Roboto.ttf",
  variable: "--font-roboto",
  weight: "100 900",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const marcellus = localFont({
  src: "../public/marcellus.ttf",
  variable: "--font-marcellus",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://paul-here.vercel.app"),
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
      className={`${roboto.variable} ${geistMono.variable} ${marcellus.variable} h-full antialiased`}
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
            <LayoutChrome footer={<Footer />}>{children}</LayoutChrome>
          </Lenis>
        </StoreProvider>
      </body>
    </html>
  );
}
