"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { PortfolioProjectCardData } from "@/data/portfolioChatbot";

interface ProjectCardProps {
  project: PortfolioProjectCardData;
  index?: number;
}

/**
 * Static full-width technical L-bracket project card with a 16:9 thumbnail.
 */
export default function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const visibleTech = project.techStack.slice(0, 3);
  const extraTechCount = project.techStack.length - visibleTech.length;
  const formattedIndex = String(index + 1).padStart(2, "0");

  return (
    <div className="relative overflow-hidden rounded-sm border border-[var(--border-light)] bg-[var(--bg-main)] p-3.5 sm:p-4">
      {/* Static L-Shaped Corner Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-20 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 border-[var(--accent-primary)]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-20 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 border-[var(--accent-primary)]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 border-[var(--accent-primary)]/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-20 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 border-[var(--accent-primary)]/50"
      />

      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
        {/* 16:9 Thumbnail */}
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)] sm:w-52">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.thumbnail}
            alt={project.title}
            className="h-full w-full object-cover"
          />
         
        </div>

        {/* Right Content */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            {/* Top Telemetry Header: Index + Category + Year */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)]/60">
                  {formattedIndex}
                </span>
                <span className="h-2.5 w-px bg-[var(--border-light)]" />
                <span className="truncate font-mono text-[10px] tracking-widest text-[var(--text-secondary)] uppercase">
                  {project.category}
                </span>
              </div>

              <span className="shrink-0 rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                {project.year}
              </span>
            </div>

            {/* Title & Description */}
            <div className="mt-1.5 space-y-1">
              <h4 className="truncate text-sm font-semibold text-[var(--text-main)]">
                {project.title}
              </h4>
              <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {project.shortDescription}
              </p>
            </div>
          </div>

          {/* Bottom Row: Tech Stack + Actions */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-light)]/50 pt-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {visibleTech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
              {extraTechCount > 0 && (
                <span className="px-1 font-mono text-[10px] text-[var(--text-secondary)]/70">
                  +{extraTechCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text-main)] uppercase tracking-wider"
                >
                  <ExternalLink size={10} />
                  Live
                </a>
              )}

              <Link
                href={project.href}
                className="inline-flex items-center gap-1 rounded-sm border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--accent-primary)] uppercase tracking-wider"
              >
                Details
                <ArrowUpRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
