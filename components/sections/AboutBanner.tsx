"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import me from "../../app/assets/images/me.jpeg";

const AboutBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card 1 (/01): Smooth diagonal sweep & radial drift
      gsap.to(".card-1 .orb-primary", {
        keyframes: [
          {
            x: -95,
            y: 85,
            scale: 1.18,
            rotation: 90,
            duration: 1.5,
            ease: "sine.inOut",
          },
          {
            x: -24,
            y: 20,
            scale: 0.94,
            rotation: 180,
            duration: 1.4,
            ease: "sine.inOut",
          },
          {
            x: -115,
            y: 98,
            scale: 1.16,
            rotation: 270,
            duration: 1.5,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 360,
            duration: 1.4,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-highlight", {
        keyframes: [
          { x: -82, y: 74, scale: 1.22, duration: 1.25, ease: "sine.inOut" },
          { x: -32, y: 26, scale: 0.92, duration: 1.2, ease: "sine.inOut" },
          { x: -104, y: 90, scale: 1.18, duration: 1.25, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.2, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-accent", {
        keyframes: [
          { x: -96, y: 80, scale: 1.2, duration: 1.35, ease: "sine.inOut" },
          { x: -18, y: 52, scale: 0.95, duration: 1.3, ease: "sine.inOut" },
          { x: -84, y: 96, scale: 1.15, duration: 1.35, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.3, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-void", {
        keyframes: [
          { x: -72, y: 66, scale: 0.86, duration: 1.3, ease: "sine.inOut" },
          { x: -22, y: 16, scale: 1.16, duration: 1.3, ease: "sine.inOut" },
          { x: -88, y: 78, scale: 0.9, duration: 1.3, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.3, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // Card 2 (/02): Smooth cross-axis glide & gentle scale pulse
      gsap.to(".card-2 .orb-primary", {
        keyframes: [
          {
            x: -115,
            y: 24,
            scale: 1.2,
            rotation: -120,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: -24,
            y: 98,
            scale: 0.92,
            rotation: -210,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: -96,
            y: 80,
            scale: 1.18,
            rotation: -300,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: -360,
            duration: 1.35,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-highlight", {
        keyframes: [
          { x: -102, y: 18, scale: 0.88, duration: 1.2, ease: "sine.inOut" },
          { x: -20, y: 88, scale: 1.24, duration: 1.2, ease: "sine.inOut" },
          { x: -108, y: 74, scale: 0.94, duration: 1.2, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.15, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-accent", {
        keyframes: [
          { x: -20, y: 92, scale: 1.2, duration: 1.35, ease: "sine.inOut" },
          { x: -110, y: 28, scale: 0.9, duration: 1.35, ease: "sine.inOut" },
          { x: -68, y: 98, scale: 1.16, duration: 1.35, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.25, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-void", {
        keyframes: [
          { x: -90, y: 30, scale: 1.18, duration: 1.3, ease: "sine.inOut" },
          { x: -22, y: 82, scale: 0.84, duration: 1.3, ease: "sine.inOut" },
          { x: -98, y: 86, scale: 1.14, duration: 1.3, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.25, ease: "sine.inOut" },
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
              Forward Deployed / Field Engineering
            </h3>
            <h1 className="font-instrument-serif text-4xl sm:text-5xl leading-[1.04] tracking-[0.03em] font-extralight text-[var(--text-main)]">
              
              <span className="text-[var(--accent-primary)] ">Engineering {" "} </span>
              the experience behind every{" "}
              <span className="text-[var(--google-yellow)] ">interaction</span>.
            </h1>
          </div>

          <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)] max-w-[175px]">
            Embedded with customers from discovery to scale
          </p>
        </div>

        {/* Box 2 (/01): Red, Maroon, Purple & Warm Orange Glow */}
        <div className="group card-1 box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)] p-6 sm:p-4 flex flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          {/* Animated Glow & Radial Void Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Static base diagonal gradient */}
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

            {/* Void cutout orb */}
            <div
              className="orb-void absolute top-[34%] right-[30%] h-[58%] w-[46%] rounded-full opacity-80 blur-[44px] will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            {/* Radial mask keeping the bottom-left corner clean in var(--bg-main) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            {/* Bottom gradient scrim for text legibility */}
            <div
              className="absolute inset-x-0 bottom-0 h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-[var(--text-secondary)]">
            /01
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-xl sm:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-2.5">
              Diagnose on the ground
            </h2>
            <p className="text-[12.5px] text-justify leading-[1.6] text-[var(--text-secondary)]">
              Work directly with operators, data pipelines, and legacy systems
              to pinpoint bottlenecks, edge cases, and high-leverage workflows.
            </p>
          </div>
        </div>

        {/* Box 3 (/02): Blue, Green, Purple & Prussian Blue Glow */}
        <div className="group card-2 box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] bg-[var(--bg-main)] text-[var(--text-main)] border border-[var(--border-light)] p-6 sm:p-4 flex flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          {/* Animated Glow & Radial Void Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Static base diagonal gradient */}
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

            {/* Void cutout orb */}
            <div
              className="orb-void absolute top-[34%] right-[30%] h-[58%] w-[46%] rounded-full opacity-80 blur-[44px] will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            {/* Radial mask keeping the bottom-left corner clean in var(--bg-main) */}
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            {/* Bottom gradient scrim for text legibility */}
            <div
              className="absolute inset-x-0 bottom-0 h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-[var(--text-secondary)]">
            /02
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-xl sm:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-2.5">
              Ship resilient systems that stick
            </h2>
            <p className="text-[12.5px] text-justify leading-[1.6] text-[var(--text-secondary)]">
              Build custom integrations, automation, and observability with
              clear runbooks so teams run reliably and core product learnings
              feed back upstream.
            </p>
          </div>
        </div>

        {/* Box 4: Full-Bleed Image Card */}
        <div className="group box relative w-full min-h-[420px] lg:h-[70vh] rounded-[20px] overflow-hidden border border-[var(--border-light)] bg-[var(--bg-secondary)]">
          <img
            className="h-full w-full object-cover object-center"
            src={me.src}
            alt="Forward deployed engineer portrait"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default AboutBanner;
