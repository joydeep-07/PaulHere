"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { projects, type ProjectFilterOption } from "@/data/projects";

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
          <div className="rounded-xl border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/50 px-6 py-14 text-center">
            <p className="font-instrument-serif text-2xl text-[var(--text-main)]">
              No projects found
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)]">
              There are currently no projects matching the &ldquo;{selectedCategory}&rdquo; category.
            </p>
            {onResetFilter && (
              <button
                type="button"
                onClick={onResetFilter}
                className="mt-5 inline-flex cursor-pointer items-center rounded-full border border-[var(--border-light)] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-main)] transition-colors hover:border-[var(--accent-primary)]/40 hover:text-[var(--accent-primary)]"
              >
                All Projects
              </button>
            )}
          </div>
        ) : (
          <motion.div
            layout
            className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => router.push(`/project/${project.id}`)}
                  className="
                    card-item group relative cursor-pointer
                    rounded-xl border border-[var(--border-light)]/50
                    bg-[var(--bg-secondary)]/80
                    transition-all duration-500
                    hover:bg-[var(--bg-secondary)]
                    overflow-hidden transform-gpu
                  "
                >
                  {/* IMAGE */}
                  <div
                    className="relative overflow-hidden rounded-lg m-3 sm:m-4
                    h-[220px] sm:h-[280px] md:h-[320px] lg:h-[380px]"
                  >
                    {!loadedImages[project.id] && (
                      <div className="absolute inset-0 rounded-lg bg-[var(--border-light)] animate-pulse" />
                    )}

                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      onLoad={() => handleImageLoad(project.id)}
                      className="relative z-10 w-full h-full object-contain rounded-lg transition-opacity duration-500"
                    />
                  </div>

                  {/* CONTENT */}
                  <div className="px-4 pb-5">
                    <div className="flex items-center justify-between w-full">
                      <h2 className="font-heading text-xl sm:text-2xl leading-tight tracking-[0.01em] text-[var(--text-main)]">
                        {project.title}
                      </h2>{" "}
                      <span className="text-xs sm:text-sm opacity-60 whitespace-nowrap">
                        {project.year}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm line-clamp-2 text-justify text-[var(--text-secondary)]/80">
                      {project.shortDescription}
                    </p>
                  </div>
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