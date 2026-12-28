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
    // Hyper-smooth inertial scrolling tuned for both laptop (wheel/trackpad) and mobile (syncTouch)
    const lenis = new Lenis({
      lerp: 0.065,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      syncTouch: true,
      syncTouchLerp: 0.075,
      touchInertiaExponent: 1.8,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.45,
      allowNestedScroll: "smooth",
      anchors: true,
      stopInertiaOnNavigate: true,
      autoResize: true,
    });

    lenisRef.current = lenis;

    // Synchronize Lenis with GSAP ScrollTrigger on a single unified ticker
    gsap.registerPlugin(ScrollTrigger);
    lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset scroll cleanly and refresh ScrollTrigger bounds on route changes
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    const lenis = lenisRef.current;
    if (!lenis) return;

    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }
    const rafId = window.requestAnimationFrame(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return <>{children}</>;
}

export { LenisProvider as Lenis };
