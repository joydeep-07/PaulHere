"use client";

import React, { useMemo } from "react";
import { GooeyNav, type GooeyNavItem } from "@/components/ui";
import { useAppSelector } from "@/store/hooks";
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
  const mode = useAppSelector((state) => state.theme.mode);

  const items = useMemo<GooeyNavItem[]>(
    () =>
      categories.map((category) => ({
        label: (
          <span className="inline-flex items-center gap-2 tracking-[0.04em]">
            <span>{category}</span>
            <span className="font-mono text-[10px] opacity-65">
              {counts[category] ?? 0}
            </span>
          </span>
        ),
      })),
    [categories, counts],
  );

  const activeIndex = Math.max(0, categories.indexOf(activeCategory));

  return (
    <div
      role="group"
      aria-label="Filter projects by category"
      className={`flex max-w-full items-center ${className}`.trim()}
    >
      <GooeyNav
        items={items}
        activeIndex={activeIndex}
        theme={mode}
        color="var(--google-blue)"
        activeTextColor="#ffffff"
        size="sm"
        frame={false}
        itemStyle="pill"
        particleCount={15}
        spread={56}
        animationTime={600}
        timeVariance={300}
        gooeyness={0.5}
        wobble={0.5}
        hoverEffect={false}
        onChange={(index) => {
          const nextCategory = categories[index];
          if (nextCategory) onChange(nextCategory);
        }}
      />
    </div>
  );
};

export default ProjectFilter;
