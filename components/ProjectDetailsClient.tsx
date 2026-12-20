"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Layers,
  Maximize2,
  Server,
  ShieldCheck,
  X,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { IoChevronUp } from "react-icons/io5";
import type { ProjectItem, ProjectMedia } from "@/data/projects";
import { PORTFOLIO_PROFILE } from "@/data/portfolioChatbot";
import {
  AccentHeader,
  Button,
  SECTION_HEADING_CLASSES,
  SECTION_SUBHEADING_CLASSES,
} from "@/components/ui";

const GOOGLE_ACCENTS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

const BADGE_ACCENT_MAP: Record<ProjectItem["badgeVariant"], string> = {
  blue: "var(--google-blue)",
  green: "var(--google-green)",
  yellow: "var(--google-yellow)",
  red: "var(--google-red)",
};

type ArchitectureLayerKey =
  | "all"
  | "frontend"
  | "backend"
  | "auth"
  | "databaseAndIntegrations"
  | "stateManagement"
  | "performanceAndScalability";

interface ArchitectureLayerItem {
  key: Exclude<ArchitectureLayerKey, "all">;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accent: string;
  items: string[];
}

export interface ProjectDetailsClientProps {
  project?: ProjectItem;
  projectIndex?: number;
  totalProjects?: number;
  prevProject?: ProjectItem;
  nextProject?: ProjectItem;
  relatedProjects?: ProjectItem[];
}

function SectionHeadingBlock({
  number,
  label,
  title,
  accent,
  description,
  meta,
}: {
  number: string;
  label: string;
  title: string;
  accent: string;
  description?: string;
  meta?: string;
}) {
  return (
    <div className="space-y-2.5 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[var(--text-secondary)] sm:text-[11px]">
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span>
            {number} / {label}
          </span>
        </div>
        {meta && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[var(--text-secondary)]/75">
            {meta}
          </span>
        )}
      </div>

      <h2 className={SECTION_SUBHEADING_CLASSES}>{title}</h2>

      {description && (
        <p className="max-w-3xl text-xs leading-[1.8] sm:leading-[1.85] text-[var(--text-secondary)] sm:text-sm">
          {description}
        </p>
      )}
    </div>
  );
}

const revealProps = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: "some" as const },
  transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
};

export default function ProjectDetailsClient({
  project,
  projectIndex,
  totalProjects,
  prevProject,
  nextProject,
  relatedProjects = [],
}: ProjectDetailsClientProps) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [activeArchLayer, setActiveArchLayer] =
    useState<ArchitectureLayerKey>("all");
  const [openChallengeIndex, setOpenChallengeIndex] = useState<number | null>(
    null,
  );

  const toggleChallenge = (index: number) => {
    setOpenChallengeIndex((prev) => (prev === index ? null : index));
  };

  const mediaItems = useMemo<ProjectMedia[]>(() => {
    if (!project) return [];
    const base: ProjectMedia = {
      src: project.thumbnail,
      alt: `${project.title} preview`,
      caption: `${project.title} — ${project.category}`,
    };
    if (project.gallery && project.gallery.length > 0) {
      return [base, ...project.gallery.filter((item) => item.src !== base.src)];
    }
    return [base];
  }, [project]);

  const currentMedia = mediaItems[activeMediaIndex] ?? mediaItems[0];

  const architectureLayers = useMemo<ArchitectureLayerItem[]>(() => {
    const arch = project?.architecture;
    if (!arch) return [];

    const layers: ArchitectureLayerItem[] = [];

    if (arch.frontend && arch.frontend.length > 0) {
      layers.push({
        key: "frontend",
        label: "Frontend Architecture",
        shortLabel: "Frontend",
        icon: Code2,
        accent: "var(--google-blue)",
        items: arch.frontend,
      });
    }
    if (arch.backend && arch.backend.length > 0) {
      layers.push({
        key: "backend",
        label: "Backend & API Services",
        shortLabel: "Backend",
        icon: Server,
        accent: "var(--google-green)",
        items: arch.backend,
      });
    }
    if (arch.auth && arch.auth.length > 0) {
      layers.push({
        key: "auth",
        label: "Authentication & Authorization",
        shortLabel: "Auth",
        icon: ShieldCheck,
        accent: "var(--google-red)",
        items: arch.auth,
      });
    }
    if (
      arch.databaseAndIntegrations &&
      arch.databaseAndIntegrations.length > 0
    ) {
      layers.push({
        key: "databaseAndIntegrations",
        label: "Database & Integrations",
        shortLabel: "Data & APIs",
        icon: Database,
        accent: "var(--google-yellow)",
        items: arch.databaseAndIntegrations,
      });
    }
    if (arch.stateManagement && arch.stateManagement.length > 0) {
      layers.push({
        key: "stateManagement",
        label: "State Management",
        shortLabel: "State",
        icon: Activity,
        accent: "var(--google-blue)",
        items: arch.stateManagement,
      });
    }
    if (
      arch.performanceAndScalability &&
      arch.performanceAndScalability.length > 0
    ) {
      layers.push({
        key: "performanceAndScalability",
        label: "Performance & Scalability",
        shortLabel: "Performance",
        icon: Cpu,
        accent: "var(--google-green)",
        items: arch.performanceAndScalability,
      });
    }

    return layers;
  }, [project]);

  const visibleArchitectureLayers = useMemo(() => {
    if (activeArchLayer === "all") return architectureLayers;
    return architectureLayers.filter((layer) => layer.key === activeArchLayer);
  }, [activeArchLayer, architectureLayers]);

  // Dynamic section registry so numbering never skips when optional data is absent
  const sections = useMemo(() => {
    if (!project) return [];
    const list: { id: string; shortLabel: string }[] = [
      { id: "overview", shortLabel: "Overview" },
    ];
    if (project.features.length > 0) {
      list.push({ id: "features", shortLabel: "Capabilities" });
    }
    if (
      (project.techGroups && project.techGroups.length > 0) ||
      project.techStack.length > 0
    ) {
      list.push({ id: "stack", shortLabel: "Stack" });
    }
    if (
      architectureLayers.length > 0 ||
      Boolean(project.architecture?.summary) ||
      (project.architecture?.dataFlow &&
        project.architecture.dataFlow.length > 0) ||
      (project.strategies && project.strategies.length > 0)
    ) {
      list.push({ id: "architecture", shortLabel: "Architecture" });
    }
    if (project.developmentProcess && project.developmentProcess.length > 0) {
      list.push({ id: "process", shortLabel: "Process" });
    }
    if (project.challenges && project.challenges.length > 0) {
      list.push({ id: "challenges", shortLabel: "Challenges" });
    }
    if (
      (project.contributions && project.contributions.length > 0) ||
      (project.futureImprovements && project.futureImprovements.length > 0) ||
      (project.takeaways && project.takeaways.length > 0)
    ) {
      list.push({ id: "details", shortLabel: "Role & Outlook" });
    }
    return list.map((item, idx) => ({
      ...item,
      number: String(idx + 1).padStart(2, "0"),
    }));
  }, [project, architectureLayers.length]);

  const getSectionNumber = (id: string) =>
    sections.find((s) => s.id === id)?.number ?? "01";

  // Lightbox keyboard navigation & scroll lock
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      } else if (event.key === "ArrowRight" && mediaItems.length > 1) {
        setActiveMediaIndex((prev) => (prev + 1) % mediaItems.length);
      } else if (event.key === "ArrowLeft" && mediaItems.length > 1) {
        setActiveMediaIndex(
          (prev) => (prev - 1 + mediaItems.length) % mediaItems.length,
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, mediaItems.length]);

  const handleJumpToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!project) {
    return (
      <div className="flex-1 w-full px-4 sm:px-6 md:px-12 py-32 flex flex-col items-start justify-center gap-5">
        <AccentHeader text="404 · Case Study" />
        <h1 className={SECTION_HEADING_CLASSES}>Project not found</h1>
        <p className="max-w-xl text-sm text-[var(--text-secondary)] leading-relaxed">
          The project you are looking for does not exist or may have been moved.
          Return to the projects archive to continue browsing.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Button href="/projects" variant="primary" size="sm">
            Back to Projects
          </Button>
          <Button href="/" variant="outline" size="sm">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const projectAccent = BADGE_ACCENT_MAP[project.badgeVariant];
  const accentEnd =
    GOOGLE_ACCENTS[
      (GOOGLE_ACCENTS.indexOf(projectAccent as (typeof GOOGLE_ACCENTS)[number]) +
        1) %
        GOOGLE_ACCENTS.length
    ];
  const statusLabel =
    project.status ?? (project.liveLink ? "Live" : "Completed");
  const isLive = statusLabel === "Live" && Boolean(project.liveLink);

  const metaSnapshot = [
    { label: "Role", value: project.role ?? "Developer" },
    {
      label: "Architecture / Type",
      value: project.projectType ?? project.categories[0] ?? "Web Application",
    },
    { label: "Year", value: String(project.year) },
    { label: "Status", value: statusLabel },
  ];

  const hasMoreInfo =
    (project.contributions && project.contributions.length > 0) ||
    (project.futureImprovements && project.futureImprovements.length > 0) ||
    (project.takeaways && project.takeaways.length > 0);

  return (
    <>
      <article className="flex-1 w-full overflow-x-clip px-4 sm:px-6 md:px-12 pt-20 sm:pt-24 lg:pt-28 pb-28 md:pb-24">
        {/* TOP BREADCRUMB BAR */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between gap-3 sm:gap-4 pb-2"
        >
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href="/projects"
              className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[var(--text-main)] transition-colors hover:text-[var(--google-blue)]"
            >
              <ChevronLeft
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>All Projects</span>
            </Link>

            <span
              className="shrink-0 text-xs text-[var(--text-secondary)]/45"
              aria-hidden="true"
            >
              /
            </span>

            <span className="truncate font-mono text-[10px] sm:text-[11px] text-[var(--text-secondary)]">
              {project.title}
            </span>
          </div>

          {typeof projectIndex === "number" &&
            typeof totalProjects === "number" && (
              <div className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.16em] text-[var(--text-secondary)]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: projectAccent }}
                  aria-hidden="true"
                />
                <span>
                  {String(projectIndex + 1).padStart(2, "0")} /{" "}
                  {String(totalProjects).padStart(2, "0")}
                </span>
              </div>
            )}
        </motion.div>

        {/* HERO BAND — HEADING & ACTIONS ON TOP, PROJECTS-CARD STYLE IMAGE BELOW */}
        <header className="space-y-7 py-7 sm:space-y-9 sm:py-12 lg:space-y-10 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4 sm:space-y-5 lg:space-y-6"
          >
            <AccentHeader
              text={`${project.category} · ${project.year}`}
              className="max-w-full"
            />

            <h1 className="font-instrument-serif break-words text-[2.25rem] leading-[1.08] tracking-[0.015em] text-[var(--text-main)] sm:text-5xl lg:text-6xl xl:text-7xl">
              {project.title}
            </h1>

            <p className="max-w-4xl text-justify text-sm leading-[1.85] sm:leading-[1.9] text-[var(--text-secondary)] sm:text-[15px] lg:text-base">
              {project.shortDescription}
            </p>

            {/* Category line + Action links */}
            <div className="flex flex-col items-start gap-4 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[var(--text-secondary)] sm:text-[11px]">
                {project.categories.map((cat) => (
                  <span key={cat} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: projectAccent }}
                      aria-hidden="true"
                    />
                    <span className="text-[var(--text-main)]">{cat}</span>
                  </span>
                ))}
                <span
                  className="text-[var(--text-secondary)]/45"
                  aria-hidden="true"
                >
                  /
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isLive
                        ? "var(--google-green)"
                        : projectAccent,
                    }}
                    aria-hidden="true"
                  />
                  <span>{statusLabel}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-x-7">
                {project.liveLink && (
                  <a
                    href={project.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--google-blue)] px-5 py-2.5 sm:px-6 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90 active:scale-[0.98]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}

                {project.githubLink ? (
                  <a
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 py-1 lg:py-0 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-main)] transition-colors hover:text-[var(--google-blue)]"
                  >
                    <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Source Code</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <a
                    href={PORTFOLIO_PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 py-1 lg:py-0 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-main)] transition-colors hover:text-[var(--google-blue)]"
                  >
                    <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub Profile</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}

                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 py-1 lg:py-0 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)]"
                >
                  <span>Inquire</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </motion.div>

          {/* HERO IMAGE SHOWCASE — MATCHING MyWorks.tsx PROJECT CARD STYLE */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <div className="group relative overflow-hidden rounded-sm bg-[var(--bg-secondary)]/55 p-3 transition-all duration-300 sm:p-4 md:p-6">
              {/* Soft Google-tinted ambient glow on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25"
                style={{
                  background: `radial-gradient(circle, ${projectAccent}, transparent 70%)`,
                }}
              />

              {/* Expanding Top Accent Line */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 transition-all duration-300 ease-out group-hover:w-full"
                style={{
                  background: `linear-gradient(90deg, ${projectAccent}, ${accentEnd})`,
                }}
              />

              {/* L-Shaped Corner Borders (matching MyWorks project cards) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                style={{ borderColor: projectAccent }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                style={{ borderColor: accentEnd }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                style={{ borderColor: projectAccent }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                style={{ borderColor: accentEnd }}
              />

              {/* Top Row: Year + Index Badge + Expand Button */}
              <div className="relative z-10 mb-3 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-secondary)]/85 sm:text-[11px]">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: projectAccent }}
                    aria-hidden="true"
                  />
                  {project.year}
                </span>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-main)]/75 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[var(--text-secondary)]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: accentEnd }}
                      aria-hidden="true"
                    />
                    {String((projectIndex ?? 0) + 1).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Expand ${project.title} screenshot`}
                    className="inline-flex h-8 w-8 sm:h-7 sm:w-7 lg:h-6 lg:w-6 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-main)]/75 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5 lg:h-3 lg:w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Inner Inset-Bordered Screenshot */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={`View full preview of ${project.title}`}
                className="relative z-10 block w-full cursor-zoom-in overflow-hidden rounded-sm bg-[var(--bg-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--google-blue)]"
                style={{
                  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${projectAccent} 20%, transparent)`,
                }}
              >
                {imageFailed ? (
                  <div className="flex h-[210px] w-full flex-col items-center justify-center gap-2 px-6 text-center text-[var(--text-secondary)] sm:h-[340px] md:h-[440px] lg:h-[540px]">
                    <Layers className="h-7 w-7 opacity-50" aria-hidden="true" />
                    <span className="text-xs">
                      Preview image unavailable for {project.title}
                    </span>
                  </div>
                ) : (
                  <img
                    src={currentMedia?.src ?? project.thumbnail}
                    alt={currentMedia?.alt ?? project.title}
                    onError={() => setImageFailed(true)}
                    className="h-[210px] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015] sm:h-[340px] md:h-[440px] lg:h-[540px]"
                  />
                )}
              </button>

              {/* Bottom Row: Primary Category + Zoom Cue (matching MyWorks WORK →) */}
              <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3 pt-1">
                <div className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] text-[var(--text-secondary)] sm:text-[11px]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: projectAccent }}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {project.liveLink
                      ? project.liveLink
                          .replace(/^https?:\/\//, "")
                          .replace(/\/$/, "")
                      : (currentMedia?.caption ??
                        `${project.categories[0] ?? "Project"} · ${project.title}`)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="shrink-0 cursor-pointer font-mono text-[10px] uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-0.5"
                  style={{ color: projectAccent }}
                >
                  ZOOM →
                </button>
              </div>
            </div>

            {mediaItems.length > 1 && (
              <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pt-1">
                {mediaItems.map((item, idx) => {
                  const isActive = idx === activeMediaIndex;
                  return (
                    <button
                      key={`${item.src}-${idx}`}
                      type="button"
                      onClick={() => {
                        setImageFailed(false);
                        setActiveMediaIndex(idx);
                      }}
                      aria-label={`View screenshot ${idx + 1} of ${project.title}`}
                      className={`h-16 w-28 shrink-0 cursor-pointer overflow-hidden rounded-sm transition-opacity ${
                        isActive
                          ? "opacity-100 ring-2 ring-offset-2 ring-offset-[var(--bg-main)]"
                          : "opacity-55 hover:opacity-100"
                      }`}
                      style={
                        isActive
                          ? { ["--tw-ring-color" as string]: projectAccent }
                          : undefined
                      }
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </header>

        {/* FULL-WIDTH METADATA SPECIFICATION STRIP */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Project metadata"
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4 py-5 sm:gap-x-8 sm:py-6 lg:gap-y-5"
        >
          {metaSnapshot.map((meta, idx) => {
            const accent = GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length];
            return (
              <div key={meta.label} className="min-w-0 space-y-1 sm:space-y-1.5">
                <span className="inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[var(--text-secondary)]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{meta.label}</span>
                </span>
                <p className="break-words text-xs sm:text-sm font-medium text-[var(--text-main)]">
                  {meta.value}
                </p>
              </div>
            );
          })}
        </motion.section>

        {/* MINIMAL INLINE SECTION JUMP NAV */}
        <nav
          aria-label="Case study sections"
          className="no-scrollbar -mx-4 flex touch-pan-x items-center gap-x-5 overflow-x-auto px-4 py-3 sm:-mx-6 sm:gap-x-7 sm:px-6 md:mx-0 md:px-0"
        >
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => handleJumpToSection(section.id)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 border-b border-transparent pb-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--google-blue)] hover:text-[var(--text-main)]"
            >
              <span className="font-mono text-[10px] text-[var(--text-secondary)]/65">
                {section.number}
              </span>
              <span>{section.shortLabel}</span>
            </button>
          ))}
        </nav>

        {/* 01 / OVERVIEW — HEADING ON TOP, CONTENT BELOW */}
        <motion.section
          id="overview"
          {...revealProps}
          className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
        >
          <SectionHeadingBlock
            number={getSectionNumber("overview")}
            label="Overview"
            title="Context, problem & engineering objectives"
            accent="var(--google-blue)"
            description="What this system solves, why it was built, and the technical goals guiding its architecture."
          />

          <div className="space-y-7 sm:space-y-9 lg:space-y-10">
            <p className="w-full text-justify text-sm sm:text-base leading-[1.85] sm:leading-[1.9] text-[var(--text-main)] lg:text-[17px]">
              {project.description}
            </p>

            {(project.problemStatement || project.motivation) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7 md:gap-10 lg:gap-14 pt-2 sm:pt-4">
                {project.problemStatement && (
                  <div className="space-y-2.5">
                    <h3 className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-main)]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--google-red)]"
                        aria-hidden="true"
                      />
                      Problem Statement
                    </h3>
                    <p className="text-justify text-sm leading-[1.85] text-[var(--text-secondary)]">
                      {project.problemStatement}
                    </p>
                  </div>
                )}

                {project.motivation && (
                  <div className="space-y-2.5">
                    <h3 className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-main)]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]"
                        aria-hidden="true"
                      />
                      Engineering Motivation
                    </h3>
                    <p className="text-justify text-sm leading-[1.85] text-[var(--text-secondary)]">
                      {project.motivation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {project.objectives && project.objectives.length > 0 && (
              <div className="space-y-3 sm:space-y-4 pt-2 sm:pt-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                  Core Objectives
                </h3>
                <ol className="space-y-2.5 sm:space-y-3">
                  {project.objectives.map((objective, idx) => (
                    <li
                      key={objective}
                      className="flex items-start gap-3.5 sm:gap-5 py-1 text-xs sm:text-sm leading-[1.75] sm:leading-[1.8]"
                    >
                      <span
                        className="mt-0.5 shrink-0 font-mono text-xs font-medium"
                        style={{
                          color: GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length],
                        }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="w-full text-justify text-[var(--text-main)]">
                        {objective}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </motion.section>

        {/* 02 / FEATURES & CAPABILITIES — STACKED */}
        {project.features.length > 0 && (
          <motion.section
            id="features"
            {...revealProps}
            className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
          >
            <SectionHeadingBlock
              number={getSectionNumber("features")}
              label="Capabilities"
              title="Core functionalities & features"
              accent="var(--google-green)"
              description="Key user-facing capabilities and system-level behaviors delivered in this build."
              meta={`${project.features.length} items`}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-12 gap-y-4 sm:gap-y-5">
              {project.features.map((feature, index) => {
                const accent = GOOGLE_ACCENTS[index % GOOGLE_ACCENTS.length];
                return (
                  <div
                    key={feature}
                    className="flex items-start gap-3.5 sm:gap-4 py-0.5 sm:py-1"
                  >
                    <span
                      className="mt-0.5 sm:mt-1 shrink-0 font-mono text-[11px] font-medium"
                      style={{ color: accent }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-justify text-xs sm:text-sm leading-[1.75] text-[var(--text-secondary)]">
                      {feature}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* 03 / TECHNOLOGY STACK — STACKED */}
        {((project.techGroups && project.techGroups.length > 0) ||
          project.techStack.length > 0) && (
          <motion.section
            id="stack"
            {...revealProps}
            className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
          >
            <SectionHeadingBlock
              number={getSectionNumber("stack")}
              label="Technology Stack"
              title="Languages, frameworks & tooling"
              accent="var(--google-yellow)"
              description="Technologies organized by architectural layer."
              meta={`${project.techStack.length} listed`}
            />

            {project.techGroups && project.techGroups.length > 0 ? (
              <dl className="space-y-5 sm:space-y-6">
                {project.techGroups.map((group, idx) => {
                  const accent = GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length];
                  return (
                    <div
                      key={group.label}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 py-0.5 sm:py-1"
                    >
                      <dt className="sm:col-span-4 lg:col-span-3 inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[var(--text-secondary)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: accent }}
                          aria-hidden="true"
                        />
                        <span>{group.label}</span>
                      </dt>
                      <dd className="sm:col-span-8 lg:col-span-9 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 sm:gap-x-3 sm:gap-y-2 text-xs sm:text-sm font-medium text-[var(--text-main)]">
                        {group.items.map((tech, itemIdx) => (
                          <React.Fragment key={tech}>
                            <span>{tech}</span>
                            {itemIdx < group.items.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="text-[var(--text-secondary)]/35"
                              >
                                /
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2 text-sm font-medium text-[var(--text-main)]">
                {project.techStack.map((tech, idx) => (
                  <React.Fragment key={tech}>
                    <span>{tech}</span>
                    {idx < project.techStack.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="text-[var(--text-secondary)]/35"
                      >
                        /
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {/* 04 / TECHNICAL IMPLEMENTATION & ARCHITECTURE — STACKED */}
        {(architectureLayers.length > 0 ||
          Boolean(project.architecture?.summary) ||
          (project.architecture?.dataFlow &&
            project.architecture.dataFlow.length > 0) ||
          (project.strategies && project.strategies.length > 0)) && (
          <motion.section
            id="architecture"
            {...revealProps}
            className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
          >
            <SectionHeadingBlock
              number={getSectionNumber("architecture")}
              label="Technical Implementation"
              title="Architecture, data flow & engineering design"
              accent="var(--google-blue)"
              description="System boundaries, API integration patterns, state handling, and scalability decisions."
            />

            <div className="space-y-7 sm:space-y-9 lg:space-y-10">
              {project.architecture?.summary && (
                <p className="w-full text-justify text-sm sm:text-base leading-[1.8] sm:leading-[1.85] text-[var(--text-main)]">
                  {project.architecture.summary}
                </p>
              )}

              {/* End-to-End Data Flow Pipeline */}
              {project.architecture?.dataFlow &&
                project.architecture.dataFlow.length > 0 && (
                  <div className="space-y-3 sm:space-y-4 py-1 sm:py-2">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                      Data &amp; Request Flow
                    </h3>
                    <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3.5 sm:gap-y-3 text-xs sm:text-sm font-medium text-[var(--text-main)]">
                      {project.architecture.dataFlow.map((step, idx) => (
                        <React.Fragment key={step}>
                          <span className="inline-flex items-start sm:items-center gap-2">
                            <span
                              className="mt-0.5 sm:mt-0 shrink-0 font-mono text-[10px]"
                              style={{
                                color:
                                  GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length],
                              }}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{step}</span>
                          </span>
                          {idx <
                            (project.architecture?.dataFlow?.length ?? 0) -
                              1 && (
                            <ArrowRight
                              className="ml-1.5 h-3 w-3 shrink-0 rotate-90 text-[var(--text-secondary)]/55 sm:ml-0 sm:h-3.5 sm:w-3.5 sm:rotate-0"
                              aria-hidden="true"
                            />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

              {/* Underline Layer Tabs */}
              {architectureLayers.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Architecture layers"
                  className="no-scrollbar -mx-4 flex touch-pan-x items-center gap-5 overflow-x-auto border-b border-[var(--border-light)]/70 px-4 sm:-mx-6 sm:gap-6 sm:px-6 md:mx-0 md:px-0"
                >
                  {[
                    { key: "all" as const, label: "All Layers" },
                    ...architectureLayers.map((layer) => ({
                      key: layer.key,
                      label: layer.shortLabel,
                    })),
                  ].map((tab) => {
                    const isActive = activeArchLayer === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveArchLayer(tab.key)}
                        className={`relative shrink-0 cursor-pointer pb-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                          isActive
                            ? "text-[var(--text-main)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {tab.label}
                        {isActive && (
                          <motion.span
                            layoutId={`arch-underline-${project.id}`}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--google-blue)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Two-Column Architecture Layer Sections (heading on top, bullets below) */}
              {visibleArchitectureLayers.length > 0 && (
                <div
                  className={`grid grid-cols-1 gap-x-12 lg:gap-x-16 ${
                    visibleArchitectureLayers.length > 1 ? "md:grid-cols-2" : ""
                  }`}
                >
                  {visibleArchitectureLayers.map((layer) => {
                    const Icon = layer.icon;
                    return (
                      <motion.div
                        key={layer.key}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24 }}
                        className="space-y-3 sm:space-y-4 py-4 sm:py-6"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className="h-4 w-4 shrink-0"
                            style={{ color: layer.accent }}
                            aria-hidden="true"
                          />
                          <h3 className="text-sm font-semibold text-[var(--text-main)] sm:text-base">
                            {layer.label}
                          </h3>
                        </div>

                        <ul className="space-y-2 sm:space-y-2.5 pl-0 sm:pl-6">
                          {layer.items.map((detail) => (
                            <li
                              key={detail}
                              className="flex items-start gap-2.5 sm:gap-3 text-justify text-xs sm:text-sm leading-[1.75] sm:leading-[1.8] text-[var(--text-secondary)]"
                            >
                              <span
                                className="mt-2 sm:mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: layer.accent }}
                                aria-hidden="true"
                              />
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Strategy Notes — Open Editorial Grid */}
              {project.strategies && project.strategies.length > 0 && (
                <div className="space-y-5 sm:space-y-6 pt-4 sm:pt-6">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    Architectural Decisions &amp; Strategy
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-6 sm:gap-y-8">
                    {project.strategies.map((strategy, index) => {
                      const accent =
                        GOOGLE_ACCENTS[index % GOOGLE_ACCENTS.length];
                      return (
                        <div
                          key={strategy.title}
                          className="space-y-2 pt-2"
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <h4 className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: accent }}
                                aria-hidden="true"
                              />
                              <span>{strategy.title}</span>
                            </h4>
                            <span className="font-mono text-[10px] text-[var(--text-secondary)]/65">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>
                          <p className="text-justify text-xs sm:text-[13.5px] leading-[1.75] text-[var(--text-secondary)]">
                            {strategy.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* 05 / DEVELOPMENT PROCESS — STACKED */}
        {project.developmentProcess &&
          project.developmentProcess.length > 0 && (
            <motion.section
              id="process"
              {...revealProps}
              className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
            >
              <SectionHeadingBlock
                number={getSectionNumber("process")}
                label="Development Process"
                title="Execution phases & build sequence"
                accent="var(--google-green)"
                meta={`${project.developmentProcess.length} phases`}
              />

              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-7 sm:gap-y-8 lg:gap-y-10 ${
                  project.developmentProcess.length >= 4
                    ? "lg:grid-cols-4"
                    : "lg:grid-cols-3"
                }`}
              >
                {project.developmentProcess.map((step, idx) => {
                  const accent = GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length];
                  return (
                    <div
                      key={`${step.phase}-${step.title}`}
                      className="space-y-2.5 sm:space-y-3 border-t-2 pt-4 sm:pt-5"
                      style={{ borderColor: accent }}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                        Phase {step.phase}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold leading-snug text-[var(--text-main)]">
                        {step.title}
                      </h3>
                      <p className="text-justify text-xs sm:text-sm leading-[1.75] text-[var(--text-secondary)]">
                        {step.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

        {/* 06 / CHALLENGES & SOLUTIONS — TWO-COLUMN ACCORDION (MATCHING ContactFaq) */}
        {project.challenges && project.challenges.length > 0 && (() => {
          const splitIndex = Math.ceil(project.challenges.length / 2);
          const leftChallenges = project.challenges
            .slice(0, splitIndex)
            .map((item, offset) => ({ item, index: offset }));
          const rightChallenges = project.challenges
            .slice(splitIndex)
            .map((item, offset) => ({ item, index: splitIndex + offset }));

          const renderAccordionItem = ({
            item,
            index,
          }: {
            item: { challenge: string; solution: string };
            index: number;
          }) => {
            const isOpen = openChallengeIndex === index;
            const accent = GOOGLE_ACCENTS[index % GOOGLE_ACCENTS.length];

            return (
              <div
                key={item.challenge}
                className="relative border-b border-[var(--border-light)]/60"
              >
                {/* Smooth Left Accent Bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2.5px] origin-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    backgroundColor: accent,
                    transform: isOpen ? "scaleY(1)" : "scaleY(0)",
                    opacity: isOpen ? 1 : 0,
                  }}
                />

                {/* Challenge Trigger */}
                <button
                  type="button"
                  onClick={() => toggleChallenge(index)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 sm:gap-5 px-2.5 py-4 sm:px-4 sm:py-6 text-left"
                >
                  <div className="flex min-w-0 items-start gap-3 sm:gap-5">
                    <span
                      className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.15em] transition-colors duration-300 sm:text-xs"
                      style={{
                        color: isOpen
                          ? accent
                          : "color-mix(in srgb, var(--text-secondary) 60%, transparent)",
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          backgroundColor: accent,
                          transform: isOpen ? "scale(1.25)" : "scale(1)",
                        }}
                        aria-hidden="true"
                      />
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3
                      className="text-xs sm:text-sm leading-[1.6] transition-colors duration-300"
                      style={{
                        color: isOpen ? accent : "var(--text-main)",
                      }}
                    >
                      {item.challenge}
                    </h3>
                  </div>

                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      color: isOpen ? accent : "var(--text-secondary)",
                      transform: isOpen ? "rotate(0deg)" : "rotate(180deg)",
                    }}
                  >
                    <IoChevronUp className="text-xs" aria-hidden="true" />
                  </span>
                </button>

                {/* Smooth CSS Grid Accordion Solution */}
                <div
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    gridTemplateRows: isOpen ? "1fr" : "0fr",
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <div
                      className="pb-5 pr-4 pl-8 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pb-6 sm:pr-14 sm:pl-12"
                      style={{
                        transform: isOpen
                          ? "translateY(0)"
                          : "translateY(-6px)",
                      }}
                    >
                      <span className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]"
                          aria-hidden="true"
                        />
                        Solution
                      </span>
                      <p className="text-justify text-xs leading-[1.85] sm:leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                        {item.solution}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          };

          return (
            <motion.section
              id="challenges"
              {...revealProps}
              className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
            >
              <SectionHeadingBlock
                number={getSectionNumber("challenges")}
                label="Challenges & Solutions"
                title="Engineering hurdles & implemented fixes"
                accent="var(--google-red)"
                description="Select any challenge below to inspect how the issue was diagnosed and resolved."
                meta={`${project.challenges.length} items`}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 md:gap-10 lg:gap-16 items-start">
                <div className="border-t border-[var(--border-light)]/60">
                  {leftChallenges.map(renderAccordionItem)}
                </div>

                {rightChallenges.length > 0 && (
                  <div className="md:border-t md:border-[var(--border-light)]/60">
                    {rightChallenges.map(renderAccordionItem)}
                  </div>
                )}
              </div>
            </motion.section>
          );
        })()}

        {/* 07 / ROLE, FUTURE IMPROVEMENTS & TAKEAWAYS — STACKED */}
        {hasMoreInfo && (
          <motion.section
            id="details"
            {...revealProps}
            className="scroll-mt-20 lg:scroll-mt-24 py-9 space-y-7 sm:py-14 sm:space-y-9 lg:py-20 lg:space-y-10"
          >
            <SectionHeadingBlock
              number={getSectionNumber("details")}
              label="Role & Outlook"
              title="Contributions, roadmap & takeaways"
              accent="var(--google-yellow)"
              description={project.role}
            />

            <div className="space-y-8 sm:space-y-10 lg:space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 lg:gap-14">
                {project.contributions && project.contributions.length > 0 && (
                  <div className="space-y-3 sm:space-y-4">
                    <h3 className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-main)]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--google-blue)]"
                        aria-hidden="true"
                      />
                      My Role &amp; Contributions
                    </h3>
                    <ul className="space-y-2.5 sm:space-y-3">
                      {project.contributions.map((contribution) => (
                        <li
                          key={contribution}
                          className="flex items-start gap-2.5 sm:gap-3 text-justify text-xs sm:text-sm leading-[1.75] text-[var(--text-secondary)]"
                        >
                          <span
                            className="mt-2 sm:mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--google-blue)]/70"
                            aria-hidden="true"
                          />
                          <span>{contribution}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.futureImprovements &&
                  project.futureImprovements.length > 0 && (
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-main)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]"
                          aria-hidden="true"
                        />
                        Future Improvements
                      </h3>
                      <ul className="space-y-2.5 sm:space-y-3">
                        {project.futureImprovements.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 sm:gap-3 text-justify text-xs sm:text-sm leading-[1.75] text-[var(--text-secondary)]"
                          >
                            <span
                              className="mt-2 sm:mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--google-green)]/70"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              {project.takeaways && project.takeaways.length > 0 && (
                <div
                  className="border-l-2 pl-4 sm:pl-6 space-y-2 sm:space-y-2.5"
                  style={{ borderColor: projectAccent }}
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    Key Takeaways
                  </span>
                  {project.takeaways.map((takeaway) => (
                    <p
                      key={takeaway}
                      className="max-w-4xl text-justify text-sm sm:text-base leading-[1.8] sm:leading-[1.85] text-[var(--text-main)]"
                    >
                      {takeaway}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* PREVIOUS / NEXT PROJECT NAVIGATION */}
        {(prevProject || nextProject) && (
          <motion.section
            {...revealProps}
            aria-label="Adjacent projects"
            className="py-9 sm:py-12 lg:py-14 space-y-6 sm:space-y-8"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                Continue Exploring
              </span>
              <Link
                href="/projects"
                className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--google-blue)] hover:underline"
              >
                All Projects →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-12">
              {prevProject && (
                <Link
                  href={`/project/${prevProject.id}`}
                  className="group flex items-center gap-3.5 sm:gap-5 py-3 sm:py-4 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--google-blue)]"
                >
                  <div className="h-14 w-20 sm:h-20 sm:w-28 shrink-0 overflow-hidden rounded-sm bg-[var(--bg-secondary)]">
                    <img
                      src={prevProject.thumbnail}
                      alt={prevProject.title}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                      <ArrowLeft
                        className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                      Previous
                    </span>
                    <p className="truncate font-heading text-lg sm:text-2xl font-medium text-[var(--text-main)]">
                      {prevProject.title}
                    </p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {prevProject.category} · {prevProject.year}
                    </p>
                  </div>
                </Link>
              )}

              {nextProject && (
                <Link
                  href={`/project/${nextProject.id}`}
                  className="group flex flex-row-reverse md:flex-row items-center md:justify-end gap-3.5 sm:gap-5 py-3 sm:py-4 text-left md:text-right transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--google-blue)]"
                >
                  <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                    <span className="inline-flex items-center md:justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                      Next
                      <ArrowRight
                        className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                    <p className="truncate font-heading text-lg sm:text-2xl font-medium text-[var(--text-main)]">
                      {nextProject.title}
                    </p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {nextProject.category} · {nextProject.year}
                    </p>
                  </div>
                  <div className="h-14 w-20 sm:h-20 sm:w-28 shrink-0 overflow-hidden rounded-sm bg-[var(--bg-secondary)]">
                    <img
                      src={nextProject.thumbnail}
                      alt={nextProject.title}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </Link>
              )}
            </div>
          </motion.section>
        )}

        {/* RELATED BUILDS */}
        {relatedProjects.length > 0 && (
          <motion.section {...revealProps} className="pt-2 sm:pt-4 space-y-4 sm:space-y-5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
              Related Builds
            </span>

            <div className="space-y-2">
              {relatedProjects.map((item, idx) => {
                const accent = GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length];
                return (
                  <Link
                    key={item.id}
                    href={`/project/${item.id}`}
                    className="group flex items-center gap-3.5 sm:grid sm:grid-cols-12 sm:gap-4 py-3 sm:py-5 transition-colors hover:bg-[var(--bg-secondary)]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--google-blue)]"
                  >
                    <span
                      className="hidden sm:inline sm:col-span-1 font-mono text-[11px]"
                      style={{ color: accent }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="h-12 w-20 shrink-0 sm:h-auto sm:w-full sm:col-span-2 sm:max-w-[110px] aspect-[16/10] overflow-hidden rounded-sm bg-[var(--bg-secondary)]">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1 sm:col-span-6 space-y-0.5">
                      <h3 className="truncate font-heading text-base sm:text-xl font-medium text-[var(--text-main)]">
                        {item.title}
                      </h3>
                      <p className="truncate text-[11px] sm:text-xs text-[var(--text-secondary)]">
                        {item.category}
                      </p>
                    </div>

                    <div className="shrink-0 sm:col-span-3 flex items-center justify-end gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                      <span className="hidden md:inline text-[var(--text-secondary)]">
                        {item.year}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-0.5"
                        style={{ color: accent }}
                      >
                        <span className="hidden sm:inline">View</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        )}
      </article>

      {/* FULLSCREEN SCREENSHOT LIGHTBOX */}
      <AnimatePresence>
        {lightboxOpen && currentMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} screenshot viewer`}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/85 p-3 sm:p-8 backdrop-blur-sm"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="relative flex w-full max-w-6xl flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-3 text-white">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {project.title}
                  </p>
                  {currentMedia.caption && (
                    <p className="truncate text-xs text-white/70">
                      {currentMedia.caption}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close screenshot viewer"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative overflow-hidden rounded-sm bg-black">
                <img
                  src={currentMedia.src}
                  alt={currentMedia.alt}
                  className="max-h-[75dvh] sm:max-h-[80vh] w-full object-contain"
                />

                {mediaItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMediaIndex(
                          (prev) =>
                            (prev - 1 + mediaItems.length) % mediaItems.length,
                        )
                      }
                      aria-label="Previous screenshot"
                      className="absolute top-1/2 left-2 sm:left-3 -translate-y-1/2 inline-flex h-10 w-10 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/80"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMediaIndex(
                          (prev) => (prev + 1) % mediaItems.length,
                        )
                      }
                      aria-label="Next screenshot"
                      className="absolute top-1/2 right-2 sm:right-3 -translate-y-1/2 inline-flex h-10 w-10 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/80"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
