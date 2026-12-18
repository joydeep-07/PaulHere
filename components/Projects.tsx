"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  PROJECT_CATEGORIES,
  projects,
  type ProjectFilterOption,
} from "@/data/projects";
import MyWorks from "./sections/MyWorks";
import ProjectFilter from "./sections/ProjectFilter";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

const Projects: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectFilterOption>("All Projects");

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectFilterOption, number> = {
      "All Projects": projects.length,
      "Full Stack": 0,
      Frontend: 0,
      RAG: 0,
    };

    for (const project of projects) {
      for (const cat of project.categories) {
        counts[cat] += 1;
      }
    }

    return counts;
  }, []);

  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".projects-text-reveal-top", {
        x: -20,
        opacity: 0,
      });

      gsap.set(".projects-text-reveal", {
        x: -24,
        opacity: 0,
      });

      gsap.set(".projects-accent-line", {
        scaleX: 0,
        transformOrigin: "left center",
      });

      gsap.set(".projects-meta-reveal", {
        x: -16,
        opacity: 0,
      });

      gsap.set(".projects-filter-reveal", {
        x: 16,
        opacity: 0,
      });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.to(".projects-text-reveal-top", {
        x: 0,
        opacity: 1,
        duration: 0.55,
        clearProps: "transform,opacity",
      })
        .to(
          ".projects-accent-line",
          {
            scaleX: 1,
            duration: 0.55,
            ease: "power2.inOut",
          },
          "-=0.4",
        )
        .to(
          ".projects-text-reveal",
          {
            x: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.35",
        )
        .to(
          ".projects-meta-reveal",
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            clearProps: "transform,opacity",
          },
          "-=0.4",
        )
        .to(
          ".projects-filter-reveal",
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            clearProps: "transform,opacity",
          },
          "<",
        );
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="w-full text-[var(--text-main)] transition-colors duration-300 overflow-hidden"
    >
      {/* HEADER */}
      <section className="mx-auto max-w-8xl px-4 pt-24 sm:px-6 sm:pt-28 md:px-12 lg:pt-32">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          {/* LHS: Title, Description, Meta */}
          <div className="max-w-4xl">
            {/* LABEL */}
            <div className="inline-flex items-center gap-2.5 overflow-hidden">
              {/* 4-color Google anchor bar */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
              </div>

              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
              Selected Projects
              </span>
            </div>

            {/* HEADING */}
            <div className="overflow-hidden py-1">
              <h1
                className={`projects-text-reveal mt-5 ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,opacity]`}
              >
                Selected{" "}
                <span className="text-[var(--accent-primary)]">projects</span>{" "}
                &amp; digital experiences
              </h1>
            </div>

            {/* DESCRIPTION */}
            <div className="overflow-hidden py-1">
              <p className="projects-text-reveal mt-5 max-w-2xl text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm md:text-base transform-gpu will-change-[transform,opacity]">
                A collection of projects focused on responsive interfaces,
                interactive experiences, scalable frontend architecture, and
                practical full-stack development.
              </p>
            </div>

            {/* META */}
            <div className="mt-6 flex items-center gap-3">
              <span className="projects-meta-reveal text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-secondary)] sm:text-xs transform-gpu will-change-[transform,opacity]">
                {projects.length} Featured Projects
              </span>

              <span className="projects-meta-reveal h-1 w-1 rounded-full bg-[var(--accent-primary)] transform-gpu will-change-[transform,opacity]" />

              <span className="projects-meta-reveal text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-secondary)]/60 sm:text-xs transform-gpu will-change-[transform,opacity]">
                Selected Work
              </span>
            </div>
          </div>

          {/* RHS: CATEGORY FILTER */}
          <div className="projects-filter-reveal shrink-0 lg:self-end transform-gpu will-change-[transform,opacity]">
            <ProjectFilter
              categories={PROJECT_CATEGORIES}
              activeCategory={selectedCategory}
              counts={categoryCounts}
              onChange={setSelectedCategory}
            />
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="mt-10 w-full sm:mt-12 lg:mt-14">
        <MyWorks
          selectedCategory={selectedCategory}
          onResetFilter={() => setSelectedCategory("All Projects")}
        />
      </section>
    </div>
  );
};

export default Projects;
