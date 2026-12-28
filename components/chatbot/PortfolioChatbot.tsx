"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Lottie } from "lottie-react";
import meta from "@/animations/meta.json";
import PortfolioChatExperience from "./PortfolioChatExperience";

const subscribeNoop = () => () => {};
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ViewportBox {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius: number;
}

interface PanelClipMetrics {
  collapsedClip: string;
  openRadius: number;
  collapsedBox: ViewportBox;
  openBox: ViewportBox;
}

function getFallbackClipMetrics(): PanelClipMetrics {
  if (typeof window === "undefined") {
    const emptyBox: ViewportBox = {
      top: 0,
      left: 0,
      width: 56,
      height: 56,
      borderRadius: 28,
    };
    return {
      collapsedClip: "inset(0px 0px 0px 0px round 28px)",
      openRadius: 0,
      collapsedBox: emptyBox,
      openBox: emptyBox,
    };
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isDesktop = vw >= 768;
  const collapsedBox: ViewportBox = {
    top: isDesktop ? vh - 32 - 56 : vh - 80 - 56,
    left: isDesktop ? vw - 32 - 56 : vw - 20 - 56,
    width: 56,
    height: 56,
    borderRadius: 28,
  };
  if (isDesktop) {
    const panelWidth = Math.min(720, vw - 56);
    const panelHeight = Math.min(740, vh - 56);
    return {
      collapsedClip: `inset(${Math.max(0, Math.round(panelHeight - 60))}px 4px 4px ${Math.max(0, Math.round(panelWidth - 60))}px round 28px)`,
      openRadius: 12,
      collapsedBox,
      openBox: {
        top: Math.round(vh - 28 - panelHeight),
        left: Math.round(vw - 28 - panelWidth),
        width: Math.round(panelWidth),
        height: Math.round(panelHeight),
        borderRadius: 12,
      },
    };
  }
  return {
    collapsedClip: `inset(${Math.max(0, Math.round(vh - 136))}px 20px 80px ${Math.max(0, Math.round(vw - 76))}px round 28px)`,
    openRadius: 0,
    collapsedBox,
    openBox: {
      top: 0,
      left: 0,
      width: Math.round(vw),
      height: Math.round(vh),
      borderRadius: 0,
    },
  };
}

/**
 * Floating site-wide chatbot trigger & responsive dark-mode modal shell.
 * Expands in real time (zero delay) from the trigger button using the same
 * critically damped, zero-bounce spring feel as the mobile navbar expansion.
 */
export default function PortfolioChatbot() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const isOpen = openForPathname === pathname;
  const [mobilePanelStyle, setMobilePanelStyle] =
    useState<React.CSSProperties>({});
  const [clipMetrics, setClipMetrics] = useState<PanelClipMetrics>(
    getFallbackClipMetrics,
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);

  const expandSpring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.42, bounce: 0 };
  const closeSpring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.34, bounce: 0 };
  const fadeTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: SMOOTH_EASE };

  const measureOpenBox = useCallback((): ViewportBox | null => {
    if (typeof window === "undefined") return null;
    const panelRect = panelRef.current?.getBoundingClientRect();
    if (!panelRect || panelRect.width === 0 || panelRect.height === 0) {
      return null;
    }
    return {
      top: Math.round(panelRect.top),
      left: Math.round(panelRect.left),
      width: Math.round(panelRect.width),
      height: Math.round(panelRect.height),
      borderRadius: window.innerWidth >= 768 ? 12 : 0,
    };
  }, []);

  const measureClipMetrics = useCallback((): PanelClipMetrics => {
    if (typeof window === "undefined") return getFallbackClipMetrics();
    const isDesktop = window.innerWidth >= 768;
    const openRadius = isDesktop ? 12 : 0;
    const panelRect = panelRef.current?.getBoundingClientRect();
    const triggerEl = triggerBtnRef.current;
    const rawTriggerRect = triggerEl?.getBoundingClientRect();

    if (
      !panelRect ||
      !triggerEl ||
      !rawTriggerRect ||
      panelRect.width === 0 ||
      panelRect.height === 0
    ) {
      return getFallbackClipMetrics();
    }

    // Use unscaled layout dimensions so measuring mid-animation never drifts
    const triggerWidth = triggerEl.offsetWidth || rawTriggerRect.width;
    const triggerHeight = triggerEl.offsetHeight || rawTriggerRect.height;
    const triggerLeft =
      rawTriggerRect.left + (rawTriggerRect.width - triggerWidth) / 2;
    const triggerTop =
      rawTriggerRect.top + (rawTriggerRect.height - triggerHeight) / 2;
    const triggerRight = triggerLeft + triggerWidth;
    const triggerBottom = triggerTop + triggerHeight;

    const top = Math.max(0, Math.round(triggerTop - panelRect.top));
    const right = Math.max(0, Math.round(panelRect.right - triggerRight));
    const bottom = Math.max(0, Math.round(panelRect.bottom - triggerBottom));
    const left = Math.max(0, Math.round(triggerLeft - panelRect.left));
    const radius = Math.round(Math.min(triggerWidth, triggerHeight) / 2);

    return {
      collapsedClip: `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`,
      openRadius,
      collapsedBox: {
        top: Math.round(triggerTop),
        left: Math.round(triggerLeft),
        width: Math.round(triggerWidth),
        height: Math.round(triggerHeight),
        borderRadius: radius,
      },
      openBox: {
        top: Math.round(panelRect.top),
        left: Math.round(panelRect.left),
        width: Math.round(panelRect.width),
        height: Math.round(panelRect.height),
        borderRadius: openRadius,
      },
    };
  }, []);

  // Measure exact pixel bounds synchronously before first paint and on resize
  useLayoutEffect(() => {
    if (!mounted) return;
    const syncMetrics = () => {
      if (!isOpen) {
        setClipMetrics(measureClipMetrics());
      } else {
        const nextOpenBox = measureOpenBox();
        if (nextOpenBox) {
          setClipMetrics((prev) => ({
            ...prev,
            openRadius: nextOpenBox.borderRadius,
            openBox: nextOpenBox,
          }));
        }
      }
    };
    syncMetrics();
    window.addEventListener("resize", syncMetrics);
    return () => {
      window.removeEventListener("resize", syncMetrics);
    };
  }, [isOpen, measureClipMetrics, measureOpenBox, mounted]);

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

  const handleOpen = useCallback(() => {
    setClipMetrics(measureClipMetrics());
    setOpenForPathname(pathname);
  }, [measureClipMetrics, pathname]);

  const handleClose = useCallback(() => {
    setOpenForPathname(null);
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

  const openClip = `inset(0px 0px 0px 0px round ${clipMetrics.openRadius}px)`;
  const panelTransition = isOpen ? expandSpring : closeSpring;
  const panelOpacityTransition = reduceMotion
    ? { duration: 0 }
    : isOpen
      ? { duration: 0.1, ease: SMOOTH_EASE }
      : { duration: 0.2, ease: SMOOTH_EASE };
  const shadowBox = isOpen ? clipMetrics.openBox : clipMetrics.collapsedBox;

  return createPortal(
    <div className="w-full">
      {/* FLOATING TRIGGER BUTTON */}
      <motion.button
        ref={triggerBtnRef}
        onClick={handleOpen}
        type="button"
        aria-label="Open Portfolio AI Chat"
        aria-expanded={isOpen}
        initial={false}
        animate={{
          scale: isOpen ? 0.8 : 1,
          opacity: isOpen ? 0 : 1,
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : isOpen
              ? { duration: 0.12, ease: SMOOTH_EASE }
              : expandSpring
        }
        style={{
          pointerEvents: isOpen ? "none" : "auto",
        }}
        className="group fixed right-5 bottom-20 z-[9997] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full md:right-8 md:bottom-8"
      >
        <Lottie
          src={meta}
          loop
          autoplay
          className="h-14 w-14 md:h-12 md:w-12"
        />
      </motion.button>

      {/* BACKDROP */}
      <motion.div
        initial={false}
        animate={{
          opacity: isOpen ? 1 : 0,
        }}
        transition={fadeTransition}
        style={{
          pointerEvents: isOpen ? "auto" : "none",
        }}
        className="fixed inset-0 z-[9998] bg-black/10 backdrop-blur-[3px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* DESKTOP AMBIENT SHADOW LAYER (tracks the exact expanding panel rect) */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          top: shadowBox.top,
          left: shadowBox.left,
          width: shadowBox.width,
          height: shadowBox.height,
          borderRadius: shadowBox.borderRadius,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          top: panelTransition,
          left: panelTransition,
          width: panelTransition,
          height: panelTransition,
          borderRadius: panelTransition,
          opacity: panelOpacityTransition,
        }}
        style={{
          boxShadow: "var(--shadow-modal)",
          willChange: "top, left, width, height, border-radius, opacity",
        }}
        className="pointer-events-none fixed z-[9998] hidden md:block"
      />

      {/* THEME-AWARE GEMINI-INSPIRED CHAT PANEL */}
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-label="Portfolio AI Assistant"
        aria-hidden={!isOpen}
        inert={!isOpen}
        initial={false}
        animate={{
          clipPath: isOpen ? openClip : clipMetrics.collapsedClip,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          clipPath: panelTransition,
          opacity: panelOpacityTransition,
        }}
        style={{
          ...mobilePanelStyle,
          pointerEvents: isOpen ? "auto" : "none",
          willChange: "clip-path, opacity",
        }}
        className="
          fixed top-0 left-0 z-[9999]
          flex h-[100dvh] w-[100dvw] flex-col overflow-hidden
          rounded-none bg-[var(--bg-main)]
          md:top-auto md:right-7 md:bottom-7 md:left-auto
          md:h-[min(740px,calc(100dvh-3.5rem))]
          md:w-[min(720px,calc(100vw-3.5rem))]
          md:rounded-xl
          md:border md:border-[var(--border-subtle)]
        "
      >
        <PortfolioChatExperience
          variant="modal"
          onCloseModal={handleClose}
          expandHref="/chat"
        />
      </motion.div>
    </div>,
    document.body,
  );
}
