import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import StoreProvider from "@/store/StoreProvider";
import Lenis from "@/components/providers/Lenis";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import LayoutChrome from "@/components/layout/LayoutChrome";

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
  title: "Joydeep Paul",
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
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;var m=d?"dark":"light";r.classList.toggle("dark",d);r.setAttribute("data-theme",m);r.style.colorScheme=m;}catch(e){}try{if("scrollRestoration" in history)history.scrollRestoration="manual";window.scrollTo(0,0);}catch(e){}try{document.documentElement.setAttribute("data-buddy-preloader","pending");}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
        <StoreProvider>
          <Lenis>
            <LayoutChrome footer={<Footer />}>{children}</LayoutChrome>
          </Lenis>
        </StoreProvider>
      </body>
    </html>
  );
}
