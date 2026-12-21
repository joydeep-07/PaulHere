import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface BannerProps {
  className?: string;
}

const FrontendBanner: React.FC<BannerProps> = ({ className = "" }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. High-speed curved diagonal sweep for the amber glow
      gsap.to(".orb-amber", {
        keyframes: [
          {
            x: -64,
            y: 50,
            scale: 1.18,
            rotation: 120,
            duration: 1.05,
            ease: "sine.inOut",
          },
          {
            x: -92,
            y: 76,
            scale: 1.02,
            rotation: 215,
            duration: 1.05,
            ease: "sine.inOut",
          },
          {
            x: -40,
            y: 30,
            scale: 1.15,
            rotation: 300,
            duration: 1.05,
            ease: "sine.inOut",
          },
          {
            x: -14,
            y: 12,
            scale: 0.96,
            rotation: 345,
            duration: 1.05,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 360,
            duration: 1.05,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      // 2. High-speed curved figure-eight for the bright yellow/cream core
      gsap.to(".orb-yellow", {
        keyframes: [
          { x: -52, y: 42, scale: 1.22, duration: 0.9, ease: "sine.inOut" },
          { x: -96, y: 82, scale: 1.02, duration: 0.9, ease: "sine.inOut" },
          { x: -115, y: 98, scale: 1.15, duration: 0.9, ease: "sine.inOut" },
          { x: -70, y: 55, scale: 0.94, duration: 0.9, ease: "sine.inOut" },
          { x: -24, y: 20, scale: 1.12, duration: 0.9, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 0.9, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // 3. High-speed sweeping S-curve for the warm gold orb
      gsap.to(".orb-gold", {
        keyframes: [
          { x: -68, y: 52, scale: 1.2, duration: 1.15, ease: "sine.inOut" },
          { x: -110, y: 88, scale: 0.96, duration: 1.15, ease: "sine.inOut" },
          { x: -80, y: 102, scale: 1.16, duration: 1.15, ease: "sine.inOut" },
          { x: -30, y: 36, scale: 0.95, duration: 1.15, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.15, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // 4. High-speed diagonal swirl for the dark void cutout orb
      gsap.to(".orb-void", {
        keyframes: [
          { x: -46, y: 38, scale: 0.88, duration: 0.95, ease: "sine.inOut" },
          { x: -82, y: 68, scale: 1.14, duration: 0.95, ease: "sine.inOut" },
          { x: -54, y: 84, scale: 0.92, duration: 0.95, ease: "sine.inOut" },
          { x: -20, y: 26, scale: 1.08, duration: 0.95, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 0.95, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // 5. Snappy indicator dot pulse
      gsap.to(".studio-dot", {
        keyframes: [
          { scale: 1.38, opacity: 0.6, duration: 0.35, ease: "sine.inOut" },
          { scale: 1, opacity: 1, duration: 0.35, ease: "sine.inOut" },
        ],
        stagger: 0.14,
        repeat: -1,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--bg-main)] px-6 py-5 text-[var(--text-main)] select-none sm:px-8 sm:py-6 md:px-10 md:py-7 ${className}`}
    >
      {/* Top-Right to Center Diagonal Amber & Gold Glow blending into var(--bg-main) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Static base diagonal gradient anchored to var(--bg-main) on the bottom-left */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(225deg, #d97706 0%, #b45309 22%, #78350f 44%, var(--bg-main) 65%, var(--bg-main) 100%)",
          }}
        />

        {/* Animated blurred glow orbs */}
        <div
          className="orb-amber absolute -top-[22%] -right-[16%] h-[110%] w-[64%] rounded-full opacity-85 blur-[64px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 60% 35%, #d97706 0%, #78350f 50%, transparent 78%)",
          }}
        />
        <div
          className="orb-yellow absolute top-[2%] right-[4%] h-[74%] w-[48%] rounded-full opacity-90 blur-[52px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 55% 40%, #fef9c3 0%, #facc15 44%, transparent 74%)",
          }}
        />
        <div
          className="orb-gold absolute top-[20%] right-[16%] h-[68%] w-[46%] rounded-full opacity-80 blur-[52px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #fde68a 0%, #f59e0b 48%, transparent 76%)",
          }}
        />
        <div
          className="orb-void absolute top-[34%] right-[30%] h-[58%] w-[36%] rounded-full opacity-80 blur-[44px] will-change-transform"
          style={{ backgroundColor: "var(--bg-main)" }}
        />

        {/* Subtle top-left wash preserving contrast behind the stack label */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 45% at 0% 0%, color-mix(in srgb, var(--bg-main) 88%, transparent) 0%, color-mix(in srgb, var(--bg-main) 45%, transparent) 55%, transparent 100%)",
          }}
        />

        {/* Radial mask keeping the bottom-left corner clean and anchored to var(--bg-main) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
          }}
        />

        {/* Bottom gradient scrim for high contrast behind Featured overlay copy */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 sm:h-32"
          style={{
            background:
              "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* Top Row: Stack Label + Timeline Rule */}
      <header
        className="relative z-10 flex w-full items-center justify-between gap-4 text-[10px] font-medium tracking-[0.12em] text-[var(--text-secondary)] uppercase sm:text-[11px]"
        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      >
        <p className="truncate">
          NEXT.JS · REACT.JS · TAILWIND CSS · GSAP · FRAMER MOTION
        </p>

        <div className="flex flex-1 items-center justify-end gap-3 text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] sm:max-w-[44%] sm:gap-4">
          <span className="shrink-0">2021</span>
          <span className="h-[1px] flex-1 bg-white/35" />
          <span className="shrink-0 text-white">2026</span>
        </div>
      </header>

      {/* Center-Left Display Title */}
      <div className="relative z-10 my-auto pb-10 sm:pb-12">
        <h2
          className="text-3xl font-bold leading-[1.02] tracking-[0.02em] text-[var(--text-main)] uppercase sm:text-4xl md:text-5xl"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          <span className="block">FRONTEND</span>
          <span className="mt-1 flex items-center gap-3">
            <span>STUDIO</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="studio-dot h-2.5 w-2.5 rounded-full bg-[#facc15] shadow-[0_0_12px_rgba(250,204,21,0.9)]" />
              <span className="studio-dot h-2 w-2 rounded-full bg-[var(--text-main)]/75" />
            </span>
          </span>
        </h2>
      </div>
    </div>
  );
};

export default FrontendBanner;
