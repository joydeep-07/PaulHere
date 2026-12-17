"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Lottie } from "lottie-react";
import gsap from "gsap";
import meta from "./meta.json";
import PortfolioChatExperience from "./PortfolioChatExperience";

const subscribeNoop = () => () => {};

/**
 * Floating site-wide chatbot trigger & responsive dark-mode modal shell.
 * Opens full-viewport on mobile and a sleek elevated dialog on desktop,
 * with a button to expand into the dedicated `/chat` full-page view.
 */
export default function PortfolioChatbot() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const pathname = usePathname();
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const isOpen = openForPathname === pathname;
  const [mobilePanelStyle, setMobilePanelStyle] =
    useState<React.CSSProperties>({});

  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);

  // Ensure trigger button is visible whenever panel is closed (e.g. after route change)
  useEffect(() => {
    if (!mounted || isOpen) return;
    if (triggerBtnRef.current) {
      gsap.set(triggerBtnRef.current, {
        scale: 1,
        opacity: 1,
        pointerEvents: "auto",
      });
    }
    if (backdropRef.current) {
      gsap.set(backdropRef.current, {
        opacity: 0,
        pointerEvents: "none",
      });
    }
    if (panelRef.current) {
      gsap.set(panelRef.current, {
        opacity: 0,
        pointerEvents: "none",
      });
    }
  }, [isOpen, mounted]);

  // Body scroll lock when open
  useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, mounted]);

  // Fit mobile panel to visualViewport when soft keyboard opens
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const updateMobileViewport = () => {
      if (window.innerWidth >= 768) {
        setMobilePanelStyle({});
        return;
      }
      const vv = window.visualViewport;
      if (!vv) {
        setMobilePanelStyle({});
        return;
      }
      setMobilePanelStyle({
        height: `${Math.floor(vv.height)}px`,
        top: `${Math.floor(vv.offsetTop)}px`,
      });
    };

    updateMobileViewport();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateMobileViewport);
    vv?.addEventListener("scroll", updateMobileViewport);
    window.addEventListener("resize", updateMobileViewport);

    return () => {
      vv?.removeEventListener("resize", updateMobileViewport);
      vv?.removeEventListener("scroll", updateMobileViewport);
      window.removeEventListener("resize", updateMobileViewport);
    };
  }, [isOpen]);

  // GSAP open transition
  useEffect(() => {
    if (!mounted || !isOpen) return;

    const ctx = gsap.context(() => {
      gsap.to(triggerBtnRef.current, {
        scale: 0,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        pointerEvents: "none",
      });

      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.28,
        ease: "power2.out",
        pointerEvents: "auto",
      });

      gsap.fromTo(
        panelRef.current,
        {
          opacity: 0,
          scale: 0.96,
          y: 22,
          transformOrigin: "bottom right",
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.34,
          ease: "power3.out",
          pointerEvents: "auto",
        },
      );
    });

    return () => ctx.revert();
  }, [isOpen, mounted]);

  const handleClose = useCallback(() => {
    gsap.to(triggerBtnRef.current, {
      scale: 1,
      opacity: 1,
      duration: 0.28,
      ease: "back.out(1.5)",
      pointerEvents: "auto",
    });

    gsap.to(backdropRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
      pointerEvents: "none",
    });

    gsap.to(panelRef.current, {
      opacity: 0,
      scale: 0.96,
      y: 16,
      duration: 0.2,
      ease: "power2.in",
      pointerEvents: "none",
      onComplete: () => {
        setOpenForPathname(null);
      },
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="w-full">
      {/* FLOATING TRIGGER BUTTON */}
      <button
        ref={triggerBtnRef}
        onClick={() => setOpenForPathname(pathname)}
        type="button"
        aria-label="Open Portfolio AI Chat"
        className="group fixed right-5 bottom-20 z-[9997] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-[var(--accent-primary)]/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-[var(--accent-primary)]/40 active:scale-95 md:right-8 md:bottom-8"
      >
        <Lottie
          src={meta}
          loop
          autoplay
          className="h-14 w-14 md:h-12 md:w-12"
        />
      </button>

      {/* BACKDROP */}
      <div
        ref={backdropRef}
        className="pointer-events-none fixed inset-0 z-[9998] bg-black/55 opacity-0 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* THEME-AWARE GEMINI-INSPIRED CHAT PANEL */}
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Portfolio AI Assistant"
        style={{
          ...mobilePanelStyle,
          boxShadow: "var(--shadow-modal)",
        }}
        className="
          pointer-events-none fixed top-0 left-0 z-[9999]
          flex h-[100dvh] w-[100dvw] flex-col overflow-hidden
          rounded-none bg-[var(--bg-main)] opacity-0
          md:top-auto md:right-7 md:bottom-7 md:left-auto
          md:h-[min(740px,calc(100dvh-3.5rem))]
          md:w-[min(720px,calc(100vw-3.5rem))]
          md:rounded-[28px]
          md:border md:border-[var(--border-subtle)]
        "
      >
        <PortfolioChatExperience
          variant="modal"
          onCloseModal={handleClose}
          expandHref="/chat"
        />
      </div>
    </div>,
    document.body,
  );
}
