"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface LenisProps {
  children?: React.ReactNode;
}

export default function LenisProvider({ children }: LenisProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Always start at the top on every reload (prevent browser scroll restoration)
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const mq = window.matchMedia("(min-width: 768px)");
    let cleanupTicker: (() => void) | null = null;

    const mountLenis = () => {
      if (lenisRef.current) return;

      const lenis = new Lenis({
        lerp: 0.065,
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.95,
        allowNestedScroll: "smooth",
        anchors: true,
        stopInertiaOnNavigate: true,
        autoResize: true,
      });

      lenisRef.current = lenis;
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", ScrollTrigger.update);

      const updateTicker = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(updateTicker);
      gsap.ticker.lagSmoothing(0);

      cleanupTicker = () => {
        gsap.ticker.remove(updateTicker);
        lenis.destroy();
        lenisRef.current = null;
        cleanupTicker = null;
      };
    };

    const destroyLenis = () => {
      cleanupTicker?.();
    };

    if (mq.matches) {
      mountLenis();
    }

    const resetRaf = window.requestAnimationFrame(() => {
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    });

    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) mountLenis();
      else destroyLenis();
    };
    mq.addEventListener("change", onChange);

    return () => {
      window.cancelAnimationFrame(resetRaf);
      mq.removeEventListener("change", onChange);
      destroyLenis();
    };
  }, []);

  // Reset scroll cleanly and refresh ScrollTrigger bounds on route changes
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    const lenis = lenisRef.current;
    if (!window.location.hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    const rafId = window.requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return <>{children}</>;
}

export { LenisProvider as Lenis };
