"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import me from "../../app/assets/images/me.jpeg";
import CircularText from "../ui/CircularText";
import Circuit from ".././ui/Circuit";

const AboutBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card 1 (/01) signal pulses
      gsap.fromTo(
        ".circuit-pulse-1a",
        { strokeDashoffset: 464 },
        { strokeDashoffset: 0, duration: 3.4, repeat: -1, ease: "none" },
      );
      gsap.fromTo(
        ".circuit-pulse-1b",
        { strokeDashoffset: 408 },
        {
          strokeDashoffset: 0,
          duration: 4.1,
          delay: 0.9,
          repeat: -1,
          ease: "none",
        },
      );
      gsap.fromTo(
        ".circuit-pulse-1c",
        { strokeDashoffset: 440 },
        {
          strokeDashoffset: 0,
          duration: 3.8,
          delay: 1.7,
          repeat: -1,
          ease: "none",
        },
      );

      // Card 2 (/02) signal pulses
      gsap.fromTo(
        ".circuit-pulse-2a",
        { strokeDashoffset: 464 },
        { strokeDashoffset: 0, duration: 3.7, repeat: -1, ease: "none" },
      );
      gsap.fromTo(
        ".circuit-pulse-2b",
        { strokeDashoffset: 408 },
        {
          strokeDashoffset: 0,
          duration: 3.2,
          delay: 0.7,
          repeat: -1,
          ease: "none",
        },
      );
      gsap.fromTo(
        ".circuit-pulse-2c",
        { strokeDashoffset: 440 },
        {
          strokeDashoffset: 0,
          duration: 2.6,
          delay: 1.4,
          repeat: -1,
          ease: "none",
        },
      );

      // Card 1 (/01): Smooth diagonal sweep & radial drift
      gsap.to(".card-1 .orb-primary", {
        keyframes: [
          {
            x: -70,
            y: 55,
            scale: 1.12,
            rotation: 90,
            duration: 2.2,
            ease: "sine.inOut",
          },
          {
            x: -20,
            y: 18,
            scale: 0.95,
            rotation: 180,
            duration: 2.0,
            ease: "sine.inOut",
          },
          {
            x: -80,
            y: 65,
            scale: 1.1,
            rotation: 270,
            duration: 2.2,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 360,
            duration: 2.0,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-highlight", {
        keyframes: [
          { x: -60, y: 48, scale: 1.14, duration: 1.85, ease: "sine.inOut" },
          { x: -24, y: 20, scale: 0.94, duration: 1.8, ease: "sine.inOut" },
          { x: -72, y: 58, scale: 1.12, duration: 1.85, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.8, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-accent", {
        keyframes: [
          { x: -68, y: 52, scale: 1.12, duration: 2.0, ease: "sine.inOut" },
          { x: -16, y: 36, scale: 0.96, duration: 1.9, ease: "sine.inOut" },
          { x: -60, y: 62, scale: 1.1, duration: 2.0, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.9, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-void", {
        keyframes: [
          { x: -54, y: 44, scale: 0.88, duration: 1.9, ease: "sine.inOut" },
          { x: -18, y: 14, scale: 1.12, duration: 1.9, ease: "sine.inOut" },
          { x: -64, y: 52, scale: 0.92, duration: 1.9, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.9, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // Card 2 (/02): Smooth cross-axis glide & gentle scale pulse
      gsap.to(".card-2 .orb-primary", {
        keyframes: [
          {
            x: -80,
            y: 20,
            scale: 1.12,
            rotation: -120,
            duration: 2.1,
            ease: "sine.inOut",
          },
          {
            x: -20,
            y: 65,
            scale: 0.94,
            rotation: -210,
            duration: 2.1,
            ease: "sine.inOut",
          },
          {
            x: -68,
            y: 54,
            scale: 1.1,
            rotation: -300,
            duration: 2.1,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: -360,
            duration: 2.0,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-highlight", {
        keyframes: [
          { x: -72, y: 16, scale: 0.9, duration: 1.8, ease: "sine.inOut" },
          { x: -18, y: 58, scale: 1.15, duration: 1.8, ease: "sine.inOut" },
          { x: -76, y: 50, scale: 0.95, duration: 1.8, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.75, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-accent", {
        keyframes: [
          { x: -18, y: 60, scale: 1.12, duration: 2.0, ease: "sine.inOut" },
          { x: -76, y: 22, scale: 0.92, duration: 2.0, ease: "sine.inOut" },
          { x: -50, y: 64, scale: 1.1, duration: 2.0, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.9, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-void", {
        keyframes: [
          { x: -64, y: 24, scale: 1.12, duration: 1.9, ease: "sine.inOut" },
          { x: -18, y: 54, scale: 0.86, duration: 1.9, ease: "sine.inOut" },
          { x: -68, y: 58, scale: 1.08, duration: 1.9, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.9, ease: "sine.inOut" },
        ],
        repeat: -1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-12 px-4 sm:px-8 md:px-12 text-[var(--text-main)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-start lg:items-stretch">
        {/* Box 1: Editorial Intro Column */}
        <div className="box contents lg:flex lg:flex-col lg:justify-between lg:gap-6 w-full lg:h-[70vh] py-2 lg:py-0">
          <div className="order-1 lg:order-none">
            {/* Google-style status eyebrow pill */}
            <div className="inline-flex items-center gap-2 py-1 mb-3 sm:mb-4">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-blue)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-red)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
              </span>
              <h3 className="text-[11px] tracking-tight font-mono text-[var(--text-secondary)]">
                Forward Deployed / Field Engineering
              </h3>
            </div>

            <h1 className="font-instrument-serif text-3xl sm:text-4xl xl:text-5xl leading-[1.06] tracking-[0.03em] font-extralight text-[var(--text-main)]">
              <span className="text-[var(--google-blue)]">Engineering </span>
              the experience behind every{" "}
              <span className="text-[var(--google-yellow)]">interaction</span>.
            </h1>

           
          </div>

          <div className="hidden lg:flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)] transition-all duration-300 hover:w-10" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
            </div>
            <p className="text-[13px] font-medium text-[var(--text-secondary)]">
              Field Engineering · Systems &amp; AI
            </p>
          </div>
        </div>

        {/* Portrait & CircularText Column */}
        <div className="group box order-2 lg:order-none relative isolate w-full aspect-[4/5] lg:aspect-auto h-[60vh] lg:h-[70vh] [container-type:inline-size]">
          <div className="absolute inset-0 overflow-hidden rounded-t-[20px] rounded-b-[50%] [border-bottom-left-radius:50%_50cqw] [border-bottom-right-radius:50%_50cqw] ring-1 ring-[var(--border-light)]/30 group-hover:ring-[var(--google-blue)]/50 transition-all duration-500">
            <img
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              src={me.src}
              alt="Forward deployed engineer portrait"
              loading="lazy"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          </div>

          {/* Subtle top-right Google-style live status pill */}
          <div className="pointer-events-none absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-main)]/80 backdrop-blur-md border border-[var(--border-light)]/30 px-2.5 py-1 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)] animate-pulse" />
            <span className="text-[10px] font-mono tracking-wide text-[var(--text-main)]">
              FIELD-READY
            </span>
          </div>

          <div className="pointer-events-auto absolute md:bottom-3 md:-left-10 -bottom-2 -left-2 z-20">
            <CircularText text="LET's TALK • LET's TALK • LET's TALK • " />
          </div>
        </div>

        {/* Box 2 (/01) */}
        <div className="group card-1 box hidden lg:flex relative isolate w-full lg:h-[70vh] rounded-[20px] [clip-path:inset(0_round_20px)] bg-[var(--bg-secondary)] text-[var(--text-main)] p-5 sm:p-6 lg:p-4 flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          <div className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden [clip-path:inset(0_round_20px)]">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #f97316 0%, #b91c1c 22%, #6b1448 42%, var(--bg-secondary) 64%, var(--bg-secondary) 100%)",
              }}
            />

            <div
              className="orb-primary absolute top-[4%] right-[4%] h-[78%] w-[64%] rounded-full opacity-85 blur-[42px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7e22ce 0%, #580922 50%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[12%] right-[10%] h-[58%] w-[48%] rounded-full opacity-90 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #ffedd5 0%, #fb923c 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[22%] right-[18%] h-[52%] w-[44%] rounded-full opacity-80 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #fecdd3 0%, #ef4444 48%, transparent 76%)",
              }}
            />

            <div
              className="orb-void absolute top-[34%] right-[30%] h-[46%] w-[38%] rounded-full opacity-80 blur-[32px] transform-gpu will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            <Circuit
              variant="warm"
              pulseGroup="card-1"
              maskId="circuit-mask-01"
            />

            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            <div
              className="absolute inset-x-0 bottom-0 h-28 sm:h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <div className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/15 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
            <span className="text-[11px] font-mono tracking-wider text-white/90">
              /01 · DISCOVERY
            </span>
          </div>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-lg sm:text-xl lg:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-1.5 sm:mb-2.5">
              Diagnose on the ground
            </h2>
            <p className="text-xs sm:text-[12.5px] text-justify leading-[1.55] sm:leading-[1.6] text-[var(--text-secondary)]">
              Work directly with operators, data pipelines, and legacy systems
              to pinpoint bottlenecks, edge cases, and high-leverage workflows.
            </p>
            <div className="mt-3 pt-2.5 border-t border-[var(--border-light)]/25 flex items-center justify-between text-[10.5px] font-mono text-[var(--text-secondary)]">
              <span>Audit &amp; Root Cause</span>
              <span className="text-[var(--google-yellow)]">→</span>
            </div>
          </div>
        </div>

        {/* Box 3 (/02) */}
        <div className="group card-2 box hidden lg:flex relative isolate w-full lg:h-[70vh] rounded-[20px] [clip-path:inset(0_round_20px)] bg-[var(--bg-main)] text-[var(--text-main)] p-5 sm:p-6 lg:p-4 flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          <div className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden [clip-path:inset(0_round_20px)]">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #10b981 0%, #0284c7 24%, #003153 45%, var(--bg-main) 66%, var(--bg-main) 100%)",
              }}
            />

            <div
              className="orb-primary absolute top-[4%] right-[4%] h-[78%] w-[64%] rounded-full opacity-85 blur-[42px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7c3aed 0%, #003153 54%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[12%] right-[10%] h-[58%] w-[48%] rounded-full opacity-90 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #d1fae5 0%, #10b981 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[22%] right-[18%] h-[52%] w-[44%] rounded-full opacity-80 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #bae6fd 0%, #3b82f6 48%, transparent 76%)",
              }}
            />

            <div
              className="orb-void absolute top-[34%] right-[30%] h-[46%] w-[38%] rounded-full opacity-80 blur-[32px] transform-gpu will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            <Circuit
              variant="cool"
              pulseGroup="card-2"
              maskId="circuit-mask-02"
            />

            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            <div
              className="absolute inset-x-0 bottom-0 h-28 sm:h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <div className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full bg-black/25 backdrop-blur-md border border-white/15 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
            <span className="text-[11px] font-mono tracking-wider text-white/90">
              /02 · DELIVERY
            </span>
          </div>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-lg sm:text-xl lg:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-1.5 sm:mb-2.5">
              Ship resilient systems that stick
            </h2>
            <p className="text-xs sm:text-[12.5px] text-justify leading-[1.55] sm:leading-[1.6] text-[var(--text-secondary)]">
              Build custom integrations, automation, and observability with
              clear runbooks so teams run reliably and core product learnings
              feed back upstream.
            </p>
            <div className="mt-3 pt-2.5 border-t border-[var(--border-light)]/25 flex items-center justify-between text-[10.5px] font-mono text-[var(--text-secondary)]">
              <span>Runbooks &amp; Scale</span>
              <span className="text-[var(--google-green)]">→</span>
            </div>
          </div>
        </div>

        {/* Mobile-only Texts Below Image */}
        <div className="lg:hidden order-3 md:col-span-2 flex flex-col gap-5 pt-1">
          <div className="flex items-center justify-between">
            <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)]">
              Embedded with customers from discovery to scale
            </p>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-4 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-red)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
            </div>
          </div>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--google-yellow)] mb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
              /01 · DISCOVERY
            </span>
            <h2 className="font-instrument-serif text-xl font-medium leading-[1.2] text-[var(--text-main)] mb-1.5">
              Diagnose on the ground
            </h2>
            <p className="text-xs leading-[1.6] text-[var(--text-secondary)]">
              Work directly with operators, data pipelines, and legacy systems
              to pinpoint bottlenecks, edge cases, and high-leverage workflows.
            </p>
          </div>

          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[var(--google-blue)] mb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
              /02 · DELIVERY
            </span>
            <h2 className="font-instrument-serif text-xl font-medium leading-[1.2] text-[var(--text-main)] mb-1.5">
              Ship resilient systems that stick
            </h2>
            <p className="text-xs leading-[1.6] text-[var(--text-secondary)]">
              Build custom integrations, automation, and observability with
              clear runbooks so teams run reliably and core product learnings
              feed back upstream.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutBanner;
