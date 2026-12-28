"use client";

import React from "react";
import { SECTION_SUBHEADING_CLASSES } from "@/components/ui";
import AccentHeader from "@/components/ui/AccentHeader";
import BuddySeat from "@/components/buddy/BuddySeat";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

interface InfoItem {
  title: string;
  period: string;
  logo: string;
}

const INFO_ITEMS: InfoItem[] = [
  {
    title: "Lecturer at Kendriya Vidyalaya",
    period: "2026 / 2027",
    logo: "https://i.pinimg.com/736x/67/b5/2d/67b52d68f625bea41cf941bded9b08ca.jpg",
  },
  {
    title: "Masters in Computer Applications",
    period: "2026 / 2028",
    logo: "https://i.pinimg.com/736x/70/85/a4/7085a4e10fca016c9897b97b8e14b0a1.jpg",
  },
  {
    title: "Bachelors in Computer Applications",
    period: "2022 / 2025",
    logo: "https://upload.wikimedia.org/wikipedia/en/9/97/Kazi_Nazrul_University_Logo.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
  },
  {
    title: "MERN Development",
    period: "2024 / Kolkata",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRw1_x4zLd7NXOGg4g3AdS_YwR5_Tw-LjGGi1d24zjufxZOFmMMewUevwpe&s=10",
  },
  {
    title: "Matric & Higher Secondary",
    period: "2020 / 2022",
    logo: "https://i.pinimg.com/736x/bd/ef/3e/bdef3e26c8d6da0bacdece6203782f62.jpg",
  },
];

const AboutMe: React.FC = () => {
  return (
    <section className="w-full flex justify-center py-16 sm:py-20 overflow-hidden transition-colors duration-300">
      <div className="max-w-8xl px-4 sm:px-6 md:px-12 w-full">
        {/* SINGLE GRID FOR A CONTINUOUS VERTICAL DIVIDER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-0">
          {/* LEFT COLUMN: ABOUT ME */}
          <div className="lg:col-span-7 lg:pr-12 xl:pr-16 flex flex-col">
            <div className="mb-10">
              <AccentHeader text="About Me" className="mb-6" />
              <p className="md:max-w-md max-w-[270px] text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 leading-relaxed">
                A quick overview of who I am, what I do, and how I create
                meaningful digital experiences.
              </p>
            </div>

            <div className="space-y-6">
              <p className="text-sm text-justify text-[var(--text-main)] dark:text-[var(--text-main)]/80 leading-[1.9]">
                I&apos;m{" "}
                <span className="font-medium text-[var(--google-green)] dark:opacity-90">
                  Joydeep Paul
                </span>
                , Software Developer focused on building intelligent, scalable
                applications and solving real world problems through modern
                engineering. Experienced in full-stack development with{" "}
                <span>React, Next.js, Node.js, and AI integration</span>, with a
                strong interest in{" "}
                <span className="font-medium text-[var(--google-green)] dark:opacity-85">
                  Forward Deployed Engineering
                </span>
                , bridging the gap between technology, AI, and practical
                business solutions.
              </p>

              <p className="text-sm text-justify text-[var(--text-secondary)] dark:text-[var(--text-secondary)] leading-[1.9]">
                When I&apos;m away from the screen, I enjoy the little things
                that make life interesting. You&apos;ll probably find me
                exploring new places, discovering hidden cafés, enjoying a good
                cup of coffee, listening to music, or capturing moments through
                photography. I&apos;m naturally curious and love having
                conversations that introduce me to new perspectives and ideas. I
                enjoy travelling, experimenting with new things, and
                occasionally stepping away from technology to appreciate the
                world around me. I believe some of the best ideas come when
                you&apos;re not actively looking for them, perhaps over a quiet
                coffee or during an unplanned adventure.
              </p>
            </div>

            <div className="mt-8 hidden sm:flex">
              <BuddySeat id="about" spotSize={82} />
            </div>
          </div>

          {/* RIGHT COLUMN: QUICK INFO */}
          <div className="lg:col-span-5 relative lg:pl-12 xl:pl-16 flex flex-col">
            {/* CLEAN VERTICAL DIVIDER WITH SUBTLE FADE (Desktop) */}
            <div
              className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[var(--border-light)] to-transparent dark:via-[var(--border-light)]/60"
              aria-hidden="true"
            />

            {/* QUICK INFO HEADER */}
            <div className="mb-8 lg:mb-10">
              <h2
                className={`${SECTION_SUBHEADING_CLASSES} text-3xl sm:text-4xl dark:text-[var(--text-main)]/85`}
              >
                Quick{" "}
                <span className="text-[var(--google-green)] dark:opacity-90">
                  info
                </span>
              </h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 leading-relaxed">
                Education, experience, technical skills, and professional
                development background.
              </p>
            </div>

            {/* QUICK INFO LIST WITH CLEAN HAIRLINE DIVIDERS */}
            <div className="border-y border-[var(--border-subtle)]/80 dark:border-[var(--border-subtle)]/50 divide-y divide-[var(--border-subtle)]/80 dark:divide-[var(--border-subtle)]/50">
              {INFO_ITEMS.map(({ title, period, logo }, index) => {
                const accent = GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length];
                return (
                  <div
                    key={index}
                    className="group flex items-center justify-between gap-4 sm:gap-6 py-3.5 transition-colors duration-300"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={logo}
                        alt={title}
                        className="w-9 h-9 rounded-full object-cover shrink-0 bg-white/90 p-0.5 border border-[var(--border-subtle)]"
                      />
                      <span className="truncate text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 transition-colors duration-300 group-hover:text-[var(--text-main)] dark:group-hover:text-[var(--text-main)]/95">
                        {title}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 shrink-0 text-[10px] sm:text-xs font-medium text-[var(--text-main)] dark:text-[var(--text-main)]/80 uppercase tracking-wider transition-colors duration-300 group-hover:text-[var(--google-blue)]">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: accent }}
                        aria-hidden="true"
                      />
                      {period}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
