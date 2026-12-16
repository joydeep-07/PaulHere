"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence, easeInOut } from "framer-motion";

interface BoundingBoxData {
  text: string;
  width: number;
  height: number;
  left: number;
  top: number;
}

interface HoverWordProps {
  label: string;
  children: React.ReactNode;
  onEnter: (e: React.MouseEvent<HTMLSpanElement>, label: string) => void;
  onLeave: () => void;
}

const HoverWord = React.memo(function HoverWord({
  label,
  children,
  onEnter,
  onLeave,
}: HoverWordProps) {
  return (
    <span
      onMouseEnter={(e) => onEnter(e, label)}
      onMouseLeave={onLeave}
      className="cursor-default font-light text-[var(--text-main)] transition-colors duration-200 hover:text-[var(--accent-primary)]"
    >
      {children}
    </span>
  );
});

const AVATAR_CLASSES =
  "inline-block h-[1.05em] w-[1.05em] shrink-0 rounded-full border border-[var(--border-light)] object-cover shadow-sm";

const MOBILE_AVATAR_CLASSES =
  "mx-[0.22em] inline-block h-[1.15em] w-[1.15em] align-[-0.2em] rounded-full border border-[var(--border-light)] object-cover shadow-sm";

/* ============================================================================
   1. MOBILE & TABLET VIEW (< 1024px / below `lg`)
   - Zero animations / hover state
   - Clean justified paragraph layout
============================================================================ */
function MobileTabletView() {
  return (
    <section className="block w-full overflow-x-clip pt-10 text-[var(--text-secondary)] selection:bg-[var(--accent-primary)]/20 selection:text-[var(--text-main)] sm:px-10 sm:py-20 lg:hidden">
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-left font-mono text-[1.2rem] font-semibold leading-[1.85] tracking-tight sm:text-2xl sm:leading-[1.8]">
          Hi, I&apos;m
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
            alt="Joydeep Paul"
            className={MOBILE_AVATAR_CLASSES}
          />
          <span className="font-normal text-[var(--text-main)]">
            Joydeep Paul,
          </span>{" "}
          a
          <img
            src="https://s3.amazonaws.com/cmscritic.mediasite.org/assets/products/nextjs/logo-291886093470.jpeg?v=1684765419030"
            alt="Next.js logo"
            className={MOBILE_AVATAR_CLASSES}
          />
          <span className="font-normal text-[var(--text-main)]">
            Full Stack &amp;
          </span>
          <img
            src="https://m.media-amazon.com/images/I/410aROl18kL.jpg"
            alt="React logo"
            className={MOBILE_AVATAR_CLASSES}
          />
          <span className="font-normal text-[var(--text-main)]">
            Frontend Engineer
          </span>{" "}
          Building{" "}
          <span className="font-normal text-[var(--text-main)]">
            Intelligent, Scalable Web Solutions
          </span>{" "}
          through modern{" "}
          <span className="font-normal text-[var(--text-main)]">
            Engineering
          </span>{" "}
          &amp;
          <img
            src="https://media.licdn.com/dms/image/v2/D560BAQG5wmEaqHfmDg/company-logo_200_200/B56ZqUSJh0I4AM-/0/1763424377586/google_antigravity_logo?e=2147483647&v=beta&t=09EGMp77uIgS77oquLNRli_4mMEV8oGvXklIXLBP6YM"
            alt="Anthropic logo"
            className={MOBILE_AVATAR_CLASSES}
          />
          <span className="font-normal text-[var(--text-main)]">
            AI Assisted
          </span>{" "}
          workflows.
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
   2. LAPTOP & DESKTOP VIEW (>= 1024px / `lg` and above)
   - Exact original UI, spacing, typography, and Framer Motion interactions
============================================================================ */
function LaptopDesktopView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoverBox, setHoverBox] = useState<BoundingBoxData | null>(null);

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>, label: string) => {
      if (!containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const targetRect = e.currentTarget.getBoundingClientRect();

      setHoverBox({
        text: label,
        width: Math.round(targetRect.width),
        height: Math.round(targetRect.height),
        left: targetRect.left - containerRect.left,
        top: targetRect.top - containerRect.top,
      });
    },
    [],
  );

  const handleMouseLeave = useCallback(() => {
    setHoverBox(null);
  }, []);

  return (
    <section className="relative hidden w-full items-center justify-center overflow-x-clip px-6 py-28 text-[var(--text-secondary)] transition-colors duration-300 selection:bg-[var(--accent-primary)]/20 selection:text-[var(--text-main)] sm:px-12 lg:flex lg:px-16">
      <div
        ref={containerRef}
        className="relative w-full text-center text-xl font-semibild font-mono leading-[1.45] tracking-tight sm:text-3xl lg:text-[2.55rem]"
      >
        {/* Dynamic Selection Bounding Box */}
        <AnimatePresence>
          {hoverBox && (
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.94,
                x: hoverBox.left - 10,
                y: hoverBox.top - 5,
                width: hoverBox.width + 20,
                height: hoverBox.height + 10,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                x: hoverBox.left - 10,
                y: hoverBox.top - 5,
                width: hoverBox.width + 20,
                height: hoverBox.height + 10,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
                transition: { duration: 0.25, ease: easeInOut },
              }}
              transition={{
                stiffness: 340,
                damping: 30,
                mass: 0.75,
              }}
              className="pointer-events-none absolute left-0 top-0 z-20 rounded-md border-[1.5px] border-[var(--accent-primary)] bg-[var(--accent-primary)]/[0.08]"
            >
              {/* Crisp Corner Anchor Nodes */}
              <span className="absolute -left-1 -top-1 h-2 w-2 rounded-[1.5px] border-[1.5px] border-[var(--accent-primary)] bg-[var(--bg-main)] shadow-xs" />
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-[1.5px] border-[1.5px] border-[var(--accent-primary)] bg-[var(--bg-main)] shadow-xs" />
              <span className="absolute -bottom-1 -left-1 h-2 w-2 rounded-[1.5px] border-[1.5px] border-[var(--accent-primary)] bg-[var(--bg-main)] shadow-xs" />
              <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-[1.5px] border-[1.5px] border-[var(--accent-primary)] bg-[var(--bg-main)] shadow-xs" />

              {/* Dimension & Layer Pill Badge */}
              <motion.div
                layout
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                }}
                className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-normal text-white shadow-md sm:text-[11px]"
              >
                <span>{hoverBox.text}</span>
                <span className="opacity-65">|</span>
                <span className="opacity-95">
                  {hoverBox.width} × {hoverBox.height}
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Uniform Line-Height Structured Copy */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-y-3 sm:gap-y-3.5">
          {/* Line 1: Identity + Role */}
          <p className="flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-3 leading-[1.45] sm:gap-y-3.5">
            <span>Hi, I&apos;m</span>

            {/* Profile Avatar + Split Name + Hover Hint */}
            <span className="relative inline-flex items-center gap-x-[0.28em]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                alt="Joydeep Paul"
                className={AVATAR_CLASSES}
              />

              <span className="relative inline-flex items-center gap-x-[0.28em]">
                {/* Loop Arrow (Left) + "hover here" Text (Right) */}
                <motion.span
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: easeInOut }}
                  className="pointer-events-none absolute -top-14 left-1/2 flex -translate-x-1/2 items-start gap-1.5 whitespace-nowrap sm:-top-16"
                >
                  <svg
                    width="76"
                    height="56"
                    viewBox="0 0 60 44"
                    fill="none"
                    className="-scale-x-100 text-[var(--google-yellow)] opacity-85"
                  >
                    <path
                      d="M4 6C20 4 34 11 31 20C28 27 19 23 23 16C27 9 42 15 39 38M39 38L33 31M39 38L46 32"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="-mt-1 font-serif italic text-xs tracking-normal text-[var(--text-secondary)] opacity-90 sm:text-sm lg:text-base">
                    hover here
                  </span>
                </motion.span>

                <HoverWord
                  label="First Name"
                  onEnter={handleMouseEnter}
                  onLeave={handleMouseLeave}
                >
                  Joydeep
                </HoverWord>

                <HoverWord
                  label="Last Name"
                  onEnter={handleMouseEnter}
                  onLeave={handleMouseLeave}
                >
                  Paul,
                </HoverWord>
              </span>
            </span>

            <span>a</span>

            {/* Role Group */}
            <span className="inline-flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-3 sm:gap-y-3.5">
              <img
                src="https://s3.amazonaws.com/cmscritic.mediasite.org/assets/products/nextjs/logo-291886093470.jpeg?v=1684765419030"
                alt="Next.js logo"
                className={AVATAR_CLASSES}
              />
              <HoverWord
                label="Full-Stack"
                onEnter={handleMouseEnter}
                onLeave={handleMouseLeave}
              >
                Full Stack &amp;
              </HoverWord>

              <img
                src="https://m.media-amazon.com/images/I/410aROl18kL.jpg"
                alt="React logo"
                className={AVATAR_CLASSES}
              />
              <HoverWord
                label="Frontend"
                onEnter={handleMouseEnter}
                onLeave={handleMouseLeave}
              >
                Frontend
              </HoverWord>

              <HoverWord
                label="Role"
                onEnter={handleMouseEnter}
                onLeave={handleMouseLeave}
              >
                Engineer
              </HoverWord>
            </span>
          </p>

          {/* Line 2: Value Proposition */}
          <p className="flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-3 leading-[1.45] sm:gap-y-3.5">
            <span>Building</span>
            <HoverWord
              label="Architecture"
              onEnter={handleMouseEnter}
              onLeave={handleMouseLeave}
            >
              Intelligent,
            </HoverWord>
            <HoverWord
              label="Architecture"
              onEnter={handleMouseEnter}
              onLeave={handleMouseLeave}
            >
              Scalable
            </HoverWord>
            <HoverWord
              label="Architecture"
              onEnter={handleMouseEnter}
              onLeave={handleMouseLeave}
            >
              Web Solutions
            </HoverWord>
            <span>through modern</span>
            <HoverWord
              label="Architecture"
              onEnter={handleMouseEnter}
              onLeave={handleMouseLeave}
            >
              Engineering
            </HoverWord>
            <span>&amp;</span>
            <img
              src="https://media.licdn.com/dms/image/v2/D560BAQG5wmEaqHfmDg/company-logo_200_200/B56ZqUSJh0I4AM-/0/1763424377586/google_antigravity_logo?e=2147483647&v=beta&t=09EGMp77uIgS77oquLNRli_4mMEV8oGvXklIXLBP6YM"
              alt="Anthropic logo"
              className={AVATAR_CLASSES}
            />
            <HoverWord
              label="AI Workflows"
              onEnter={handleMouseEnter}
              onLeave={handleMouseLeave}
            >
              AI Assisted
            </HoverWord>
            <span>workflows.</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Me() {
  return (
    <>
      <MobileTabletView />
      <LaptopDesktopView />
    </>
  );
}
