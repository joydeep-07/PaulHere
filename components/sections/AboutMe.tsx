"use client";

import React from "react";
import { SECTION_SUBHEADING_CLASSES } from "@/components/ui";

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
        {/* HEADERS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 mb-10">
          {/* ABOUT HEADER */}
          <div className="lg:col-span-7">
            <div className="flex items-start gap-4 sm:gap-6">
              {/* ABOUT HEADING */}
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-2.5 mb-6 overflow-hidden">
                  {/* 4-color Google anchor bar */}
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
                  </div>

                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
                   About me
                  </span>
                </div>

                <div>
                  <p className="md:max-w-md max-w-[270px] text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 leading-relaxed">
                    A quick overview of who I am, what I do, and how I create
                    meaningful digital experiences.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* QUICK INFO HEADER */}
          <div className="lg:col-span-5 hidden md:flex flex-col lg:border-l lg:border-[var(--border-light)] dark:lg:border-[var(--border-light)]/70 lg:pl-10">
            <div>
              <h2
                className={`${SECTION_SUBHEADING_CLASSES} text-3xl sm:text-4xl dark:text-[var(--text-main)]/85`}
              >
                Quick{" "}
                <span className="text-[var(--accent-primary)] dark:opacity-85">
                  info
                </span>
              </h2>
            </div>

            <div>
              <p className="mt-2 text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 leading-relaxed">
                Education, experience, technical skills, and professional
                development background.
              </p>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          {/* ABOUT CONTENT */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-sm text-justify text-[var(--text-main)] dark:text-[var(--text-main)]/80 leading-[1.9]">
                I&apos;m{" "}
                <span className="font-medium text-[var(--accent-primary)] dark:opacity-85">
                  Joydeep Paul
                </span>
                , Software Developer focused on building intelligent, scalable
                applications and solving real world problems through modern
                engineering. Experienced in full-stack development with{" "}
                <span>React, Next.js, Node.js, and AI integration</span>, with a
                strong interest in{" "}
                <span className="font-medium text-[var(--google-yellow)] dark:opacity-85">
                  Forward Deployed Engineering
                </span>
                , bridging the gap between technology, AI, and practical
                business solutions.
              </p>
            </div>

            <div>
              <p className="text-sm text-justify text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/75 leading-[1.9]">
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
          </div>

          {/* QUICK INFO CONTENT */}
          <div className="lg:col-span-5 lg:border-l lg:border-[var(--border-light)] dark:lg:border-[var(--border-light)]/70 lg:pl-10">
            {/* QUICK INFO HEADER - MOBILE */}
            <div className="md:hidden flex flex-col mb-8">
              <div>
                <h2
                  className={`${SECTION_SUBHEADING_CLASSES} text-3xl sm:text-4xl dark:text-[var(--text-main)]/85`}
                >
                  Quick{" "}
                  <span className="text-[var(--accent-primary)] dark:opacity-85">
                    info
                  </span>
                </h2>
              </div>

              <div>
                <p className="mt-2 text-xs text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 leading-relaxed">
                  Education, experience, technical skills, and professional
                  development background.
                </p>
              </div>
            </div>

            {/* QUICK INFO LIST */}
            <div className="relative">
              {/* TOP BORDER */}
              <div className="h-px w-full bg-[var(--border-light)] dark:opacity-70" />

              {INFO_ITEMS.map(({ title, period, logo }, index) => (
                <div key={index} className="relative">
                  {/* INFO ROW */}
                  <div className="group flex items-center justify-between gap-4 sm:gap-6 py-3 sm:py-3 transition-colors duration-300">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={logo}
                        alt={title}
                        className="w-9 h-9 rounded-full object-cover shrink-0 bg-white/90 p-0.5 border border-[var(--border-light)]"
                      />
                      <span className="truncate text-xs sm:text-sm text-[var(--text-secondary)] dark:text-[var(--text-secondary)]/80 transition-colors duration-300 group-hover:text-[var(--text-main)] dark:group-hover:text-[var(--text-main)]/95">
                        {title}
                      </span>
                    </div>

                    <span className="shrink-0 text-[10px] sm:text-xs font-medium text-[var(--text-main)] dark:text-[var(--text-main)]/80 uppercase tracking-wider transition-colors duration-300 group-hover:text-[var(--accent-primary)]">
                      {period}
                    </span>
                  </div>

                  {/* DIVIDER */}
                  <div className="h-px w-full bg-[var(--border-light)] dark:opacity-70" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
