"use client";

import React from "react";
import { motion } from "framer-motion";
import type { ProjectFilterOption } from "@/data/projects";

export interface ProjectFilterProps {
  categories: readonly ProjectFilterOption[];
  activeCategory: ProjectFilterOption;
  counts: Record<ProjectFilterOption, number>;
  onChange: (category: ProjectFilterOption) => void;
  className?: string;
}

const ProjectFilter: React.FC<ProjectFilterProps> = ({
  categories,
  activeCategory,
  counts,
  onChange,
  className = "",
}) => {
  return (
    <div
      role="group"
      aria-label="Filter projects by category"
      className={`flex flex-wrap w-full items-center gap-2 ${className}`.trim()}
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        const count = counts[category] ?? 0;

        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(category)}
            className={`relative inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors duration-200 sm:px-4 sm:py-2 sm:text-xs ${
              isActive
                ? "border-transparent text-[var(--bg-main)]"
                : "border-[var(--border-light)] bg-[var(--bg-secondary)]/70 text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/40 hover:text-[var(--text-main)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="projectFilterActivePill"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[var(--text-main)]"
              />
            )}

            <span className="relative z-10">{category}</span>
            <span
              className={`relative z-10 font-mono text-[10px] ${
                isActive ? "opacity-75" : "opacity-55"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default ProjectFilter;
