"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const AboutBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Fast curved diagonal sweep for the primary purple/deep glow
      gsap.to(".orb-primary", {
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

      // 2. Fast curved figure-eight for the bright highlight core
      gsap.to(".orb-highlight", {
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

      // 3. Fast sweeping S-curve for the secondary accent orb
      gsap.to(".orb-accent", {
        keyframes: [
          { x: -68, y: 52, scale: 1.2, duration: 1.15, ease: "sine.inOut" },
          { x: -110, y: 88, scale: 0.96, duration: 1.15, ease: "sine.inOut" },
          { x: -80, y: 102, scale: 1.16, duration: 1.15, ease: "sine.inOut" },
          { x: -30, y: 36, scale: 0.95, duration: 1.15, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.15, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // 4. Fast diagonal swirl for the surface void cutout orb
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full py-12 px-5 sm:px-8 md:px-12 bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
        {/* Box 1: Editorial Intro Column */}
        <div className="box w-full min-h-[340px] lg:h-[70vh] flex flex-col justify-between">
          <div>
            <h3 className="text-xs tracking-tight font-mono text-[var(--text-secondary)] mb-4">
              Editorial / Figma Template
            </h3>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4vw] xl:text-[54px] leading-[1.04] tracking-[-0.03em] font-extralight text-[var(--text-main)]">
              From brief to final design
            </h1>
          </div>

          <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)] max-w-[175px]">
            From first brief to final interface
          </p>
        </div>

        {/* Box 2 (/01): Red, Maroon, Purple & Warm Orange Glow (Theme-Aware Base) */}
        <div className="group box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)] p-6 sm:p-4 flex flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          {/* Animated Glow & Theme-Adaptive Radial Void Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Static base diagonal gradient anchored to var(--bg-secondary) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #f97316 0%, #b91c1c 22%, #6b1448 42%, var(--bg-secondary) 64%, var(--bg-secondary) 100%)",
              }}
            />

            {/* Animated blurred glow orbs */}
            <div
              className="orb-primary absolute -top-[22%] -right-[16%] h-[110%] w-[78%] rounded-full opacity-85 blur-[64px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7e22ce 0%, #580922 50%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[2%] right-[4%] h-[74%] w-[60%] rounded-full opacity-90 blur-[52px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #ffedd5 0%, #fb923c 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[20%] right-[16%] h-[68%] w-[56%] rounded-full opacity-80 blur-[52px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #fecdd3 0%, #ef4444 48%, transparent 76%)",
              }}
            />

            {/* Theme-reactive void cutout orb */}
            <div
              className="orb-void absolute top-[34%] right-[30%] h-[58%] w-[46%] rounded-full opacity-80 blur-[44px] will-change-transform"
              style={{ backgroundColor: "var(--bg-secondary)" }}
            />

            {/* Radial mask keeping the bottom-left corner clean in var(--bg-secondary) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-secondary) 0%, var(--bg-secondary) 34%, color-mix(in srgb, var(--bg-secondary) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            {/* Bottom gradient scrim for text legibility across light & dark themes */}
            <div
              className="absolute inset-x-0 bottom-0 h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-secondary) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-[var(--text-secondary)]">
            /01
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-serif text-xl sm:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-2.5">
              Clarify the opportunity
            </h2>
            <p className="text-[12.5px] text-justify leading-[1.6] text-[var(--text-secondary)]">
              Align the brief, audience, and product priorities around a shared
              understanding of what needs to change and why it matters.
            </p>
          </div>
        </div>

        {/* Box 3 (/02): Blue, Green, Purple & Prussian Blue Glow (Theme-Aware Base) */}
        <div className="group box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] bg-[var(--bg-main)] text-[var(--text-main)] border border-[var(--border-light)] p-6 sm:p-4 flex flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          {/* Animated Glow & Theme-Adaptive Radial Void Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Static base diagonal gradient anchored to var(--bg-secondary) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #10b981 0%, #0284c7 24%, #003153 45%, var(--bg-main) 66%, var(--bg-main) 100%)",
              }}
            />

            {/* Animated blurred glow orbs */}
            <div
              className="orb-primary absolute -top-[22%] -right-[16%] h-[110%] w-[78%] rounded-full opacity-85 blur-[64px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7c3aed 0%, #003153 54%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[2%] right-[4%] h-[74%] w-[60%] rounded-full opacity-90 blur-[52px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #d1fae5 0%, #10b981 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[20%] right-[16%] h-[68%] w-[56%] rounded-full opacity-80 blur-[52px] will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #bae6fd 0%, #3b82f6 48%, transparent 76%)",
              }}
            />

            {/* Theme-reactive void cutout orb */}
            <div
              className="orb-void absolute top-[34%] right-[30%] h-[58%] w-[46%] rounded-full opacity-80 blur-[44px] will-change-transform"
              style={{ backgroundColor: "var(--bg-secondary)" }}
            />

            {/* Radial mask keeping the bottom-left corner clean in var(--bg-secondary) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-secondary) 0%, var(--bg-secondary) 34%, color-mix(in srgb, var(--bg-secondary) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            {/* Bottom gradient scrim for text legibility across light & dark themes */}
            <div
              className="absolute inset-x-0 bottom-0 h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-secondary) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-[var(--text-secondary)]">
            /02
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-serif text-xl sm:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-2.5">
              Create a foundation that can grow
            </h2>
            <p className="text-[12.5px] text-justify leading-[1.6] text-[var(--text-secondary)]">
              Design a system that is easier to test, scale, document, and hand
              off as new features, content, and team members are introduced.
            </p>
          </div>
        </div>

        {/* Box 4: Full-Bleed Image Card */}
        <div className="group box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] overflow-hidden border border-[var(--border-light)] bg-[var(--bg-secondary)]">
          <img
            className="h-full w-full object-cover object-center"
            src="https://i.pinimg.com/1200x/60/54/05/605405d1b801db2341decd0c379cee7e.jpg"
            alt="Editorial design showcase"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default AboutBanner;
