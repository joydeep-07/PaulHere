"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiHome, FiUser, FiGrid, FiMail } from "react-icons/fi";

gsap.registerPlugin(ScrollTrigger);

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

export default function Navbar() {
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();

  // Desktop navbar scroll animation using matchMedia for clean mobile handling
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      gsap.set(navRef.current, {
        width: "92%",
        height: "auto",
        marginTop: 0,
      });

      gsap.to(navRef.current, {
        width: "65%",
        marginTop: "12px",
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "+=180",
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      {/* =====================================================
          TOP NAVBAR
      ===================================================== */}
      <nav
        id="navbar"
        ref={navRef}
        className="
          fixed
          top-3
          left-1/2
          -translate-x-1/2
          z-50
          w-[calc(100%-24px)]
          md:w-[100%]
          md:left-1/2
          md:px-0
        "
      >
        <div
          className="
            h-[48px]
            md:h-[50px]
            flex
            items-center
            justify-between
            px-4
            md:px-10
            rounded-full
            border
            border-[var(--border-light)]
            bg-[var(--bg-main)]/85
            backdrop-blur-xl
            shadow-lg
          "
        >
          {/* LOGO */}
          <Link href="/" className="flex items-center shrink-0">
            <h1
              className="
                text-[12px]
                md:text-base
                font-semibold
                tracking-[0.14em]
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
                      ${isActive ? "text-[var(--accent-primary)]" : ""}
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
                        text-[var(--accent-primary)]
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

          {/* THEME TOGGLE (Top bar on desktop; move to bottom bar if preferred on mobile) */}
          <div className="flex md:flex items-center shrink-0">
            <ThemeToggle />
          </div>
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
          md:hidden
        "
      >
        <div
          className="
            h-[62px]
            w-full
            flex
            items-center
            justify-around
            border-t
            border-[var(--border-light)]
            bg-[var(--bg-main)]/90
            backdrop-blur-xl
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
                  ${isActive ? "text-[var(--accent-primary)]" : "opacity-55"}
                `}
              >
                <span
                  className={`
                    text-[20px]
                    transition-transform
                    duration-300
                    ${isActive ? "text-[var(--accent-primary)]" : "scale-100"}
                  `}
                >
                  {link.icon}
                </span>
              </Link>
            );
          })}

          <div className="h-full flex flex-1 items-center justify-center">
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </>
  );
}
