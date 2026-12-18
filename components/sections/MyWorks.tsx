"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { projects, type ProjectFilterOption } from "@/data/projects";
import { Card } from "@/components/ui";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

export interface MyWorksProps {
  selectedCategory?: ProjectFilterOption;
  onResetFilter?: () => void;
}

const MyWorks: React.FC<MyWorksProps> = ({
  selectedCategory = "All Projects",
  onResetFilter,
}) => {
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const isHomePage = pathname === "/";

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All Projects") return projects;
    return projects.filter((project) =>
      project.categories.includes(selectedCategory),
    );
  }, [selectedCategory]);

  const visibleProjects = useMemo(() => {
    if (isHomePage) {
      return filteredProjects.slice(0, 4);
    }
    if (selectedCategory !== "All Projects") {
      return filteredProjects;
    }
    return showAll ? filteredProjects : filteredProjects.slice(0, 4);
  }, [isHomePage, selectedCategory, showAll, filteredProjects]);

  return (
    <div className="transition-colors duration-300">
      <div className="mx-auto max-w-[1440px] px-4 py-0 sm:px-6 lg:px-8">
        {/* PROJECT GRID */}
        {visibleProjects.length === 0 ? (
          <Card className="rounded-sm border-transparent bg-[var(--bg-secondary)]/55 px-6 py-14 text-center">
            <p className="font-instrument-serif text-2xl text-[var(--text-main)]">
              No projects found
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)] sm:text-sm">
              There are currently no projects matching the &ldquo;
              {selectedCategory}&rdquo; category.
            </p>
            {onResetFilter && (
              <button
                type="button"
                onClick={onResetFilter}
                className="mt-5 inline-flex cursor-pointer items-center rounded-sm border border-[var(--border-light)]/50 bg-[var(--bg-main)]/80 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-main)]"
              >
                All Projects
              </button>
            )}
          </Card>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, index) => {
                const accentStart =
                  GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length];
                const accentEnd =
                  GOOGLE_PARTNERS[(index + 1) % GOOGLE_PARTNERS.length];

                return (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => router.push(`/project/${project.id}`)}
                    className="card-item h-full cursor-pointer transform-gpu"
                  >
                    <Card className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm border-transparent bg-[var(--bg-secondary)]/55 p-4 transition-all duration-300 sm:p-5">
                      {/* Soft Google-tinted ambient glow on hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25"
                        style={{
                          background: `radial-gradient(circle, ${accentStart}, transparent 70%)`,
                        }}
                      />

                      {/* Expanding Top Accent Line */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 transition-all duration-300 ease-out group-hover:w-full"
                        style={{
                          background: `linear-gradient(90deg, ${accentStart}, ${accentEnd})`,
                        }}
                      />

                      {/* L-Shaped Corner Borders */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                        style={{ borderColor: accentStart }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                        style={{ borderColor: accentEnd }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                        style={{ borderColor: accentStart }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                        style={{ borderColor: accentEnd }}
                      />

                      {/* Top Row: Year + Index */}
                      <div className="relative z-10 mb-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-secondary)]/80">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accentStart }}
                            aria-hidden="true"
                          />
                          {project.year}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-main)]/75 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accentEnd }}
                            aria-hidden="true"
                          />
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      {/* IMAGE */}
                      <div
                        className="relative z-10 h-[220px] overflow-hidden rounded-sm bg-[var(--bg-main)] sm:h-[260px] md:h-[300px] lg:h-[340px]"
                        style={{
                          boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${accentStart} 20%, transparent)`,
                        }}
                      >
                        {!loadedImages[project.id] && (
                          <div className="absolute inset-0 animate-pulse bg-[var(--border-light)]" />
                        )}

                        <img
                          src={project.thumbnail}
                          alt={project.title}
                          onLoad={() => handleImageLoad(project.id)}
                          className="relative z-10 h-full w-full object-cover object-top transition-opacity duration-500"
                        />
                      </div>

                      {/* Middle Row: Title + Description */}
                      <div className="relative z-10 mt-4 space-y-1.5">
                        <h2 className="font-heading text-lg font-medium leading-tight tracking-[0.01em] text-[var(--text-main)] sm:text-2xl">
                          {project.title}
                        </h2>
                        <p className="line-clamp-2 text-justify text-xs leading-relaxed text-[var(--text-secondary)]/80 sm:text-sm">
                          {project.shortDescription}
                        </p>
                      </div>

                      {/* Bottom Row: Primary Category + Subtle Telemetry Cue */}
                      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 pt-2.5">
                        <div className="inline-flex items-center gap-1.5 truncate text-[10px] text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accentStart }}
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            {project.categories[0] ?? "Project"}
                          </span>
                        </div>

                        <span
                          className="font-mono text-[9px] uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-0.5"
                          style={{ color: accentStart }}
                        >
                          WORK →
                        </span>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* HOME PAGE → WATCH MORE */}
        {isHomePage && (
          <div className="mt-10 flex justify-center sm:mt-12">
            <button
              type="button"
              onClick={() => router.push("/projects")}
              className="cursor-pointer rounded-full border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/60 px-8 py-3 text-[10px] uppercase tracking-[0.12em] text-[var(--text-main)] backdrop-blur-md active:scale-[0.98] sm:px-10 sm:py-3.5 sm:text-xs md:px-12 md:py-4"
            >
              Watch More
            </button>
          </div>
        )}

        {/* PROJECTS PAGE → LOAD MORE */}
        {!isHomePage &&
          selectedCategory === "All Projects" &&
          filteredProjects.length > 4 &&
          !showAll && (
            <div className="mt-10 flex justify-center sm:mt-12">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="cursor-pointer rounded-full border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/60 px-8 py-3 text-[10px] uppercase tracking-[0.12em] text-[var(--text-main)] backdrop-blur-md active:scale-[0.98] sm:px-10 sm:py-3.5 sm:text-xs md:px-12 md:py-4"
              >
                Load More
              </button>
            </div>
          )}

        {/* FOOTER NOTE */}
        <div className="mt-14 flex flex-col items-center gap-3 border-t border-[var(--border-light)]/50 pt-8 pb-8 text-center sm:mt-16">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
            <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
            <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
            <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
          </div>
          <p className="text-xs text-[var(--text-secondary)] opacity-80 sm:text-sm">
            Interested in collaboration?{" "}
            <Link
              href="/contact"
              className="font-medium text-[var(--google-blue)] hover:underline"
            >
              Let&apos;s discuss your next project
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default MyWorks;
