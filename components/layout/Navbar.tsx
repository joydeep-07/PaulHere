"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import BuddyNavbarControls from "@/components/buddy/BuddyVoiceToggle";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "@/components/buddy/buddyStore";
import { FiHome, FiUser, FiGrid, FiMail } from "react-icons/fi";

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const links: NavItem[] = [
  { name: "Home", path: "/", icon: <FiHome /> },
  { name: "About", path: "/about", icon: <FiUser /> },
  { name: "Projects", path: "/projects", icon: <FiGrid /> },
  { name: "Contact", path: "/contact", icon: <FiMail /> },
];

function smoothstep01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

export default function Navbar() {
  const navRef = useRef<HTMLElement | null>(null);
  const lastScrollY = useRef(0);
  const [hidden, setHidden] = useState(false);

  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const buddy = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const isExpanded = buddy.mobileExpanded;
  const mobileText =
    buddy.mobileLine ?? "Tap Buddy to say hi or switch outfits!";
  const mobileWords = useMemo(
    () => mobileText.split(/\s+/).filter(Boolean),
    [mobileText],
  );
  const feather = 3.2;
  const cursor = isExpanded
    ? buddy.revealProgress * (mobileWords.length + feather)
    : 0;
  const expandSpring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.42, bounce: 0 };
  const fadeTransition = reduceMotion ? { duration: 0 } : { duration: 0.2 };

  const collapseMobileBuddy = () => {
    updateBuddyState({ mobileExpanded: false });
  };

  // Hide on scroll down, show on scroll up (top navbar only)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Always show at the very top of the page or if mobile Buddy is expanded
      if (currentScrollY <= 10 || isExpanded) {
        setHidden(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      // Small threshold prevents jitter on micro-scrolls
      if (currentScrollY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentScrollY < lastScrollY.current - 6) {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isExpanded]);

  return (
    <>
      {/* =====================================================
          TOP NAVBAR
      ===================================================== */}
      <nav
        id="navbar"
        ref={navRef}
        onKeyDown={(e) => {
          if (e.key === "Escape" && isExpanded) {
            e.preventDefault();
            collapseMobileBuddy();
          }
        }}
        className={`
          fixed
          top-0
          left-0
          z-50
          w-full
          p-3
          transition-transform
          duration-300
          ease-in-out
          ${hidden ? "-translate-y-full" : "translate-y-0"}
        `}
      >
        <div
          className="
            w-full
            overflow-hidden
            rounded-sm
            border
            border-[var(--border-subtle)]/50
            bg-[var(--bg-secondary)]/85
            backdrop-blur-xl
            shadow-lg
          "
        >
          {/* Main compact top bar row */}
          <div
            className="
              h-[56px]
              md:h-[60px]
              flex
              items-center
              justify-between
              px-4
              md:px-10
            "
          >
            {/* LOGO */}
            <Link href="/" className="flex items-center shrink-0">
              <h1
                className="
                  text-[12px]
                  md:text-sm
                  font-medium
                  tracking-[0.10em]
                  leading-none
                  text-[var(--text-main)]
                "
              >
                PAUL HERE
              </h1>
            </Link>

            {/* =================================================
                DESKTOP NAV LINKS
            ================================================= */}
            <ul
              className="
                hidden
                md:flex
                items-center
                gap-10
                text-sm
                font-medium
                text-[var(--text-main)]
              "
            >
              {links.map((link) => {
                const isActive = pathname === link.path;

                return (
                  <li
                    key={link.name}
                    className="relative h-6 overflow-hidden group"
                  >
                    <Link
                      href={link.path}
                      className={`
                        block
                        transition-transform
                        duration-500
                        ease-out
                        ${isActive ? "text-[var(--google-green)]" : ""}
                      `}
                    >
                      <span
                        className="
                          block
                          group-hover:-translate-y-full
                          transition-transform
                          duration-500
                        "
                      >
                        {link.name}
                      </span>

                      <span
                        className="
                          block
                          absolute
                          inset-0
                          translate-y-full
                          group-hover:translate-y-0
                          transition-transform
                          duration-500
                          text-[var(--google-green)]
                        "
                        aria-hidden="true"
                      >
                        {link.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* BUDDY PERCH + THEME TOGGLE */}
            <div className="flex items-center gap-2.5 shrink-0">
              <BuddyNavbarControls />
              <ThemeToggle />
            </div>
          </div>

          {/* Smooth height expansion showing Buddy on left + live text on right */}
          <motion.div
            className="grid grid-cols-[minmax(0,1fr)] overflow-hidden md:hidden"
            aria-hidden={!isExpanded}
            inert={!isExpanded}
            initial={false}
            animate={{
              gridTemplateRows: isExpanded ? "1fr" : "0fr",
              opacity: isExpanded ? 1 : 0,
            }}
            transition={{ ...expandSpring, opacity: fadeTransition }}
          >
            <div className="overflow-hidden min-h-0">
              <div
                onClick={collapseMobileBuddy}
                role="button"
                tabIndex={isExpanded ? 0 : -1}
                aria-label="Collapse Buddy"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    collapseMobileBuddy();
                  }
                }}
                className="flex cursor-pointer items-center gap-4 px-5 pt-2 pb-5"
              >
                {/* Left: large Buddy showcase target */}
                <span
                  data-buddy-mobile-spot=""
                  aria-hidden="true"
                  className="relative grid h-[74px] w-[74px] shrink-0 place-items-center"
                />

                {/* Vertical hairline divider matching reference layout */}
                <span
                  aria-hidden="true"
                  className="w-px self-stretch bg-[var(--border-light)]/85 my-1 shrink-0"
                />

                {/* Right: Buddy live faded-to-dark text */}
                <p className="min-w-0 flex-1 text-[13.5px] leading-[1.55] tracking-[-0.005em] text-[var(--text-main)]">
                  {mobileWords.map((word, idx) => {
                    const t = isExpanded
                      ? smoothstep01((cursor - idx) / feather)
                      : 0;
                    const opacity = 0.22 + 0.78 * t;
                    return (
                      <span
                        key={`${idx}-${word}`}
                        style={{ opacity: Number(opacity.toFixed(3)) }}
                      >
                        {word}
                        {idx < mobileWords.length - 1 ? " " : ""}
                      </span>
                    );
                  })}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </nav>

      {/* =====================================================
          MOBILE BOTTOM NAVBAR
      ===================================================== */}
      <nav
        className="
          fixed
          bottom-0
          left-0
          z-50
          w-full
          p-3
          md:hidden
        "
      >
        <div
          className="
            h-[56px]
            w-full
            flex
            items-center
            justify-around
            overflow-hidden
            rounded-sm
            border
            border-[var(--border-subtle)]/50
            bg-[var(--bg-secondary)]/85
            backdrop-blur-xl
            shadow-lg
          "
        >
          {links.map((link) => {
            const isActive = pathname === link.path;

            return (
              <Link
                key={link.name}
                href={link.path}
                aria-label={link.name}
                className={`
                  relative
                  h-full
                  flex
                  flex-1
                  items-center
                  justify-center
                  text-[var(--text-main)]
                  transition-colors
                  duration-300
                  ${isActive ? "text-[var(--google-green)]" : "opacity-55"}
                `}
              >
                <span
                  className={`
                    text-[20px]
                    transition-transform
                    duration-300
                    ${isActive ? "text-[var(--google-green)]" : "scale-100"}
                  `}
                >
                  {link.icon}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
