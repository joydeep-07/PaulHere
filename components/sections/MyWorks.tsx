"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { projects, type ProjectFilterOption } from "@/data/projects";
import { Card } from "@/components/ui";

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
      <div className="mx-auto px-4 sm:px-6 lg:px-8 py-0">
        {/* PROJECT GRID */}
        {visibleProjects.length === 0 ? (
          <Card className="rounded-sm px-6 py-14 text-center">
            <p className="font-instrument-serif text-2xl text-[var(--text-main)]">
              No projects found
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
              There are currently no projects matching the &ldquo;
              {selectedCategory}&rdquo; category.
            </p>
            {onResetFilter && (
              <button
                type="button"
                onClick={onResetFilter}
                className="mt-5 inline-flex cursor-pointer items-center rounded-sm border border-[var(--border-light)] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-main)] transition-colors hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)]"
              >
                All Projects
              </button>
            )}
          </Card>
        ) : (
          <motion.div
            layout
            className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project, index) => (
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
                  <Card className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm p-4 transition-all duration-300 hover:border-[var(--accent-primary)]/40 sm:p-5">
                    {/* Expanding Top Accent Line */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 bg-[var(--accent-primary)] transition-all duration-300 ease-out group-hover:w-full"
                    />

                    {/* L-Shaped Corner Borders */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                    />

                    {/* Top Row: Year + Index */}
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-secondary)]/70">
                        {project.year}
                      </span>

                      <span className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)]/60 transition-colors group-hover:text-[var(--accent-primary)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* IMAGE */}
                    <div className="relative h-[220px] overflow-hidden rounded-sm border border-[var(--border-light)] bg-[var(--bg-main)] sm:h-[260px] md:h-[300px] lg:h-[340px]">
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
                    <div className="mt-4 space-y-1.5">
                      <h2 className="font-heading text-lg sm:text-2xl font-medium leading-tight tracking-[0.01em] text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-primary)]">
                        {project.title}
                      </h2>
                      <p className="line-clamp-2 text-justify text-xs leading-relaxed text-[var(--text-secondary)]/80 sm:text-sm">
                        {project.shortDescription}
                      </p>
                    </div>

                    {/* Bottom Row: Primary Category + Subtle Telemetry Cue */}
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-light)]/50 pt-2">
                      <div className="truncate text-[10px] text-[var(--text-secondary)]">
                        {project.categories[0] ?? "Project"}
                      </div>

                      <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--text-secondary)]/50 transition-colors group-hover:text-[var(--text-main)]">
                        WORK
                      </span>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* HOME PAGE → WATCH MORE */}
        {isHomePage && (
          <div className="flex justify-center mt-10 sm:mt-12">
            <button
              type="button"
              onClick={() => router.push("/projects")}
              className="
                px-8 sm:px-10 md:px-12
                py-3 sm:py-3.5 md:py-4
                rounded-full
                tracking-[0.12em]
                text-[10px] sm:text-xs uppercase
                border border-[var(--border-light)]
                backdrop-blur-md
                hover:bg-[var(--accent-primary)]/5
                hover:border-[var(--accent-primary)]/20
                transition-all duration-500
                active:scale-[0.98]
              "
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
            <div className="flex justify-center mt-10 sm:mt-12">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="
                  px-8 sm:px-10 md:px-12
                  py-3 sm:py-3.5 md:py-4
                  rounded-full
                  tracking-[0.12em]
                  text-[10px] sm:text-xs uppercase
                  border border-[var(--border-light)]
                  backdrop-blur-md
                  hover:bg-[var(--accent-primary)]/5
                  hover:border-[var(--accent-primary)]/20
                  transition-all duration-500
                  active:scale-[0.98]
                "
              >
                Load More
              </button>
            </div>
          )}

        {/* FOOTER NOTE */}
        <div className="mt-14 sm:mt-16 pt-8 pb-8 border-t border-[var(--border-light)] text-center">
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] opacity-80">
            Interested in collaboration?{" "}
            <Link
              href="/contact"
              className="text-[var(--accent-primary)] font-medium hover:underline"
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
