"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  Minus,
  Sparkles,
} from "lucide-react";
import { FiCode, FiX } from "react-icons/fi";
import type { CategoryId, PortfolioCategory } from "@/data/featured";
import { projects, type ProjectItem } from "@/data/projects";
import { blogs } from "@/data/blogs";
import { SECTION_SUBHEADING_CLASSES } from "@/components/ui";

export interface FeaturedDrawerProps {
  selectedCategory: PortfolioCategory | null;
  categories: readonly PortfolioCategory[];
  bannerComponents: Record<
    CategoryId,
    React.ComponentType<{ className?: string }>
  >;
  categoryAccents: Record<CategoryId, string>;
  onClose: () => void;
  onSelectCategory: (category: PortfolioCategory) => void;
}

const FeaturedDrawerContent: React.FC<{
  category: PortfolioCategory;
  accent: string;
  categories: readonly PortfolioCategory[];
  Banner: React.ComponentType<{ className?: string }>;
  onClose: () => void;
  onSelectCategory: (category: PortfolioCategory) => void;
}> = ({ category, accent, categories, Banner, onClose, onSelectCategory }) => {
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const buildsSectionRef = useRef<HTMLDivElement | null>(null);

  const [activeTechFilter, setActiveTechFilter] = useState<string | null>(null);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
    null,
  );
  const [openHighlightIndex, setOpenHighlightIndex] = useState<number | null>(
    0,
  );
  const [copiedStack, setCopiedStack] = useState(false);

  const currentIndex = categories.findIndex((item) => item.id === category.id);
  const prevCategory =
    categories[(currentIndex - 1 + categories.length) % categories.length];
  const nextCategory = categories[(currentIndex + 1) % categories.length];

  const trackProjects = useMemo<ProjectItem[]>(() => {
    const projectMap = new Map(projects.map((item) => [item.id, item]));
    return category.featuredProjectIds
      .map((id) => projectMap.get(id))
      .filter((item): item is ProjectItem => Boolean(item));
  }, [category.featuredProjectIds]);

  const filterMatchCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tech of category.stack) {
      const normalized = tech.toLowerCase();
      const matchedCount = trackProjects.filter((project) =>
        project.techStack.some((item) => item.toLowerCase() === normalized),
      ).length;
      if (matchedCount > 0) {
        counts.set(tech, matchedCount);
      }
    }
    return counts;
  }, [category.stack, trackProjects]);

  const filteredProjects = useMemo(() => {
    if (!activeTechFilter) return trackProjects;
    const normalized = activeTechFilter.toLowerCase();
    return trackProjects.filter((project) =>
      project.techStack.some((item) => item.toLowerCase() === normalized),
    );
  }, [activeTechFilter, trackProjects]);

  const relatedBlog = useMemo(() => {
    if (!category.resource.blogSlug) return null;
    return (
      blogs.find((item) => item.slug === category.resource.blogSlug) ?? null
    );
  }, [category.resource.blogSlug]);

  const handleTechToggle = (tech: string) => {
    if (!filterMatchCounts.has(tech)) return;
    setActiveTechFilter((prev) => {
      const next = prev === tech ? null : tech;
      if (next && buildsSectionRef.current) {
        requestAnimationFrame(() => {
          buildsSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      }
      return next;
    });
  };

  const handleCopyStack = async () => {
    const text = `${category.title} Stack: ${category.stack.join(", ")}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedStack(true);
      window.setTimeout(() => setCopiedStack(false), 2000);
    } catch {
      setCopiedStack(false);
    }
  };

  const handleSwitchCategory = (target: PortfolioCategory) => {
    onSelectCategory(target);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ResourceIcon =
    category.resource.kind === "blog"
      ? BookOpen
      : category.resource.kind === "chat"
        ? Sparkles
        : Mail;

  return (
    <>
      {/* Scrollable Content */}
      <div
        ref={scrollBodyRef}
        data-lenis-prevent
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 md:p-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-7"
        >
          {/* Banner Preview */}
          <div
            className="relative h-52 overflow-hidden rounded-sm border sm:h-60"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
            }}
          >
            <Banner className="h-full w-full" />
          </div>

          {/* Title & Summary */}
          <div>
            <p
              className="mb-2 text-xs font-medium uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              {category.count}
            </p>
            <h2
              id="featured-drawer-title"
              className={`${SECTION_SUBHEADING_CLASSES} mb-3`}
              style={{ color: "var(--text-main)" }}
            >
              {category.title}
            </h2>
            <div className="mb-4 flex items-center gap-2">
              <FiCode size={14} style={{ color: accent }} aria-hidden="true" />
              <span
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                {category.location}
              </span>
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--text-main)" }}
            >
              {category.description}
            </p>
            <p
              className="mt-2.5 text-xs leading-relaxed sm:text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {category.overview}
            </p>
          </div>

          {/* Snapshot Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                label: "Linked Builds",
                value: `${trackProjects.length} projects`,
              },
              {
                label: "Timeline",
                value: category.timeline,
              },
              {
                label: "Core Focus",
                value: category.focusArea,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="min-w-0 rounded-sm border px-3 py-2.5"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <p
                  className="text-[10px] uppercase tracking-[0.12em]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {stat.label}
                </p>
                <p
                  className="mt-1 truncate text-xs font-semibold sm:text-[13px]"
                  style={{ color: "var(--text-main)" }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Key Capabilities */}
          <div>
            <h3
              className="mb-3 text-xs font-semibold uppercase tracking-[0.15em]"
              style={{ color: "var(--text-main)" }}
            >
              Core capabilities
            </h3>
            <ul className="space-y-2.5">
              {category.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0"
                    style={{ color: accent }}
                    aria-hidden="true"
                  />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Technology Stack */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3
                className="text-xs font-semibold uppercase tracking-[0.15em]"
                style={{ color: "var(--text-main)" }}
              >
                Core stack
              </h3>
              <button
                type="button"
                onClick={handleCopyStack}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-secondary)]"
                style={{
                  borderColor: "var(--border-light)",
                  color: copiedStack ? accent : "var(--text-secondary)",
                }}
              >
                {copiedStack ? (
                  <>
                    <Check size={12} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} aria-hidden="true" />
                    <span>Copy stack</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {category.stack.map((tech) => {
                const matchCount = filterMatchCounts.get(tech) ?? 0;
                const isSelected = activeTechFilter === tech;

                if (matchCount > 0) {
                  return (
                    <button
                      key={tech}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleTechToggle(tech)}
                      title={`Filter builds using ${tech}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors"
                      style={{
                        borderColor: isSelected
                          ? accent
                          : "var(--border-light)",
                        backgroundColor: isSelected
                          ? accent
                          : "var(--bg-secondary)",
                        color: isSelected ? "#ffffff" : "var(--text-main)",
                      }}
                    >
                      <span>{tech}</span>
                      <span
                        className="font-mono text-[10px]"
                        style={{
                          opacity: isSelected ? 0.9 : 0.65,
                        }}
                      >
                        {matchCount}
                      </span>
                    </button>
                  );
                }

                return (
                  <span
                    key={tech}
                    className="inline-flex items-center rounded-sm border px-2.5 py-1 text-xs"
                    style={{
                      borderColor: "var(--border-light)",
                      backgroundColor: "var(--bg-main)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {tech}
                  </span>
                );
              })}
            </div>
            {filterMatchCounts.size > 0 && (
              <p
                className="mt-2 text-[11px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Select any stack badge with a count to filter the builds below.
              </p>
            )}
          </div>

          {/* Architecture & Approach Accordion */}
          <div>
            <h3
              className="mb-3 text-xs font-semibold uppercase tracking-[0.15em]"
              style={{ color: "var(--text-main)" }}
            >
              Architecture &amp; approach
            </h3>
            <div
              className="divide-y rounded-sm border"
              style={{
                borderColor: "var(--border-light)",
                backgroundColor: "var(--bg-secondary)",
              }}
            >
              {category.architectureHighlights.map((highlight, idx) => {
                const isOpen = openHighlightIndex === idx;
                return (
                  <div
                    key={highlight.title}
                    style={{ borderColor: "var(--border-light)" }}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenHighlightIndex(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[var(--bg-main)]/60"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="font-mono text-[10px] font-semibold"
                          style={{ color: accent }}
                        >
                          0{idx + 1}
                        </span>
                        <span
                          className="text-xs font-semibold sm:text-sm"
                          style={{ color: "var(--text-main)" }}
                        >
                          {highlight.title}
                        </span>
                      </span>
                      <ChevronDown
                        size={15}
                        className={`shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        style={{ color: "var(--text-secondary)" }}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <p
                            className="px-3.5 pb-3.5 pl-9 text-xs leading-relaxed"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {highlight.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Projects / Builds */}
          <div ref={buildsSectionRef} className="scroll-mt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3
                  className="text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: "var(--text-main)" }}
                >
                  Featured builds
                </h3>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {filteredProjects.length}
                  {activeTechFilter ? ` / ${trackProjects.length}` : ""}
                </span>
              </div>

              {activeTechFilter && (
                <button
                  type="button"
                  onClick={() => setActiveTechFilter(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                  style={{
                    borderColor: accent,
                    color: accent,
                  }}
                >
                  <span>{activeTechFilter}</span>
                  <FiX size={11} />
                </button>
              )}
            </div>

            {filteredProjects.length === 0 ? (
              <div
                className="rounded-sm border px-4 py-6 text-center"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <p
                  className="text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  No builds matched &ldquo;{activeTechFilter}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTechFilter(null)}
                  className="mt-3 cursor-pointer rounded-sm border px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em]"
                  style={{
                    borderColor: "var(--border-light)",
                    color: "var(--text-main)",
                    backgroundColor: "var(--bg-main)",
                  }}
                >
                  Show all builds
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredProjects.map((project) => {
                  const isExpanded = expandedProjectId === project.id;
                  return (
                    <article
                      key={project.id}
                      className="overflow-hidden rounded-sm border transition-colors"
                      style={{
                        borderColor: isExpanded
                          ? accent
                          : "var(--border-light)",
                        backgroundColor: "var(--bg-secondary)",
                      }}
                    >
                      <div className="flex gap-3 p-3 sm:gap-3.5 sm:p-3.5">
                        <Link
                          href={`/project/${project.id}`}
                          onClick={onClose}
                          className="h-16 w-20 shrink-0 overflow-hidden rounded-sm border bg-[var(--bg-main)] sm:h-20 sm:w-24"
                          style={{ borderColor: "var(--border-light)" }}
                          aria-label={`View ${project.title} case study`}
                        >
                          <img
                            src={project.thumbnail}
                            alt={project.title}
                            className="h-full w-full object-cover object-top transition-transform duration-300 hover:scale-105"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/project/${project.id}`}
                              onClick={onClose}
                              className="truncate text-sm font-semibold transition-opacity hover:opacity-80"
                              style={{ color: "var(--text-main)" }}
                            >
                              {project.title}
                            </Link>
                            <span
                              className="shrink-0 font-mono text-[10px]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {project.year}
                            </span>
                          </div>

                          <p
                            className="mt-0.5 truncate text-[11px]"
                            style={{ color: accent }}
                          >
                            {project.category}
                          </p>

                          <p
                            className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {project.shortDescription}
                          </p>
                        </div>
                      </div>

                      {/* Tech chips + Functional Actions */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2.5 sm:px-3.5"
                        style={{
                          borderColor: "var(--border-light)",
                          backgroundColor: "var(--bg-main)",
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/project/${project.id}`}
                            onClick={onClose}
                            className="inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                            style={{ backgroundColor: accent }}
                          >
                            <span>Case Study</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                          </Link>

                          {project.liveLink && (
                            <a
                              href={project.liveLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-secondary)]"
                              style={{
                                borderColor: "var(--border-light)",
                                color: "var(--text-main)",
                              }}
                            >
                              <ExternalLink size={11} aria-hidden="true" />
                              <span>Live Demo</span>
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedProjectId(isExpanded ? null : project.id)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors hover:opacity-80"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <span>
                            {isExpanded ? "Hide details" : "Highlights"}
                          </span>
                          <ChevronDown
                            size={13}
                            className={`transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Expandable Project Features */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="overflow-hidden border-t"
                            style={{
                              borderColor: "var(--border-light)",
                              backgroundColor: "var(--bg-secondary)",
                            }}
                          >
                            <div className="space-y-3 p-3 sm:p-3.5">
                              <div>
                                <p
                                  className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                                  style={{ color: "var(--text-main)" }}
                                >
                                  Key features
                                </p>
                                <ul className="space-y-1.5">
                                  {project.features
                                    .slice(0, 4)
                                    .map((feature) => (
                                      <li
                                        key={feature}
                                        className="flex items-start gap-2 text-xs leading-relaxed"
                                        style={{
                                          color: "var(--text-secondary)",
                                        }}
                                      >
                                        <span
                                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                                          style={{ backgroundColor: accent }}
                                          aria-hidden="true"
                                        />
                                        <span>{feature}</span>
                                      </li>
                                    ))}
                                </ul>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {project.techStack.slice(0, 6).map((tech) => (
                                  <span
                                    key={tech}
                                    className="rounded-sm border px-2 py-0.5 text-[10px]"
                                    style={{
                                      borderColor: "var(--border-light)",
                                      backgroundColor: "var(--bg-main)",
                                      color: "var(--text-secondary)",
                                    }}
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Related Resource Card */}
          <Link
            href={
              relatedBlog ? `/blog/${relatedBlog.slug}` : category.resource.href
            }
            onClick={onClose}
            className="group block rounded-sm border p-4 transition-colors hover:bg-[var(--bg-secondary)]"
            style={{ borderColor: "var(--border-light)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
                    color: accent,
                  }}
                >
                  <ResourceIcon size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: accent }}
                  >
                    {relatedBlog
                      ? `${relatedBlog.category} · ${relatedBlog.readTime}`
                      : category.resource.kind === "chat"
                        ? "Interactive tool"
                        : "Collaboration"}
                  </p>
                  <p
                    className="mt-1 text-xs font-semibold sm:text-sm"
                    style={{ color: "var(--text-main)" }}
                  >
                    {relatedBlog ? relatedBlog.title : category.resource.label}
                  </p>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {relatedBlog
                      ? relatedBlog.shortDescription
                      : category.resource.description}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={15}
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: accent }}
                aria-hidden="true"
              />
            </div>
          </Link>
        </motion.div>

        {/* Footer */}
        <div
          className="mt-7 space-y-3 border-t pt-5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          style={{ borderColor: "var(--border-light)" }}
        >
          <Link
            href="/projects"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-sm py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            <span>{category.ctaLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleSwitchCategory(prevCategory)}
              className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--text-secondary)" }}
            >
              <ArrowLeft size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate">
                {prevCategory.title.split(" ")[0]}
              </span>
            </button>

            <Link
              href="/contact"
              onClick={onClose}
              className="shrink-0 text-[11px] font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--text-main)" }}
            >
              Let&apos;s talk
            </Link>

            <button
              type="button"
              onClick={() => handleSwitchCategory(nextCategory)}
              className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--text-secondary)" }}
            >
              <span className="truncate">
                {nextCategory.title.split(" ")[0]}
              </span>
              <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const subscribeNoop = () => () => {};

const FeaturedDrawer: React.FC<FeaturedDrawerProps> = ({
  selectedCategory,
  categories,
  bannerComponents,
  categoryAccents,
  onClose,
  onSelectCategory,
}) => {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Record<CategoryId, HTMLButtonElement | null>>({
    frontend: null,
    backend: null,
    ai: null,
    database: null,
  });

  const isOpen = Boolean(selectedCategory);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousActiveElementRef.current?.focus();
    };
  }, [isOpen]);

  const handleSwitchCategory = (target: PortfolioCategory) => {
    if (selectedCategory?.id === target.id) return;
    onSelectCategory(target);

    const tabEl = tabRefs.current[target.id];
    if (tabEl) {
      tabEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  };

  const selectedIndex = selectedCategory
    ? categories.findIndex((item) => item.id === selectedCategory.id)
    : 0;
  const selectedAccent = selectedCategory
    ? categoryAccents[selectedCategory.id]
    : "var(--google-blue)";
  const SelectedBanner = selectedCategory
    ? bannerComponents[selectedCategory.id]
    : null;

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {selectedCategory && SelectedBanner && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-[9994] bg-black/10 backdrop-blur-[3px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="featured-drawer-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-[9995] flex h-dvh w-full max-w-lg flex-col border-l"
            style={{
              backgroundColor: "var(--bg-main)",
              borderColor: "var(--border-light)",
            }}
          >
            {/* 4-color solid top border (no gradient) */}
            <div
              aria-hidden="true"
              className="grid h-[3px] w-full shrink-0 grid-cols-4"
            >
              <span className="bg-[var(--google-blue)]" />
              <span className="bg-[var(--google-red)]" />
              <span className="bg-[var(--google-yellow)]" />
              <span className="bg-[var(--google-green)]" />
            </div>

            {/* Header */}
            <div
              className="flex shrink-0 items-center justify-between border-b px-4 py-3.5 sm:px-5"
              style={{ borderColor: "var(--border-light)" }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: selectedAccent }}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: selectedAccent }}
                    aria-hidden="true"
                  />
                  Track overview
                </span>
                <span
                  className="font-mono text-[11px] tracking-wider"
                  style={{ color: "var(--text-secondary)" }}
                >
                  0{selectedIndex + 1} / 0{categories.length}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close track overview drawer"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 outline-none ring-0 ring-offset-0 transition-colors hover:bg-[var(--bg-secondary)] focus:outline-none focus-visible:outline-none focus:ring-0 active:outline-none"
                style={{
                  color: "var(--text-main)",
                }}
              >
                <Minus size={16} />
              </button>
            </div>

            {/* Track Switcher Tabs (stays mounted for smooth layoutId slide) */}
            <div className="shrink-0 px-4 py-2.5 sm:px-5">
              <div
                role="tablist"
                aria-label="Switch engineering track"
                className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
              >
                {categories.map((item) => {
                  const isActive = item.id === selectedCategory.id;
                  const itemAccent = categoryAccents[item.id];
                  const shortLabel = item.title.split(" ")[0];
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        tabRefs.current[item.id] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSwitchCategory(item)}
                      className="relative isolate shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium whitespace-nowrap transition-colors duration-200 active:scale-95"
                      style={{
                        borderColor: isActive
                          ? itemAccent
                          : "var(--border-light)",
                        backgroundColor: isActive
                          ? "transparent"
                          : "var(--bg-main)",
                        color: isActive ? "#ffffff" : "var(--text-secondary)",
                      }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="drawer-active-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 z-0 rounded-full"
                          style={{ backgroundColor: itemAccent }}
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: isActive ? "#ffffff" : itemAccent,
                          }}
                          aria-hidden="true"
                        />
                        {shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <FeaturedDrawerContent
              key={selectedCategory.id}
              category={selectedCategory}
              accent={selectedAccent}
              categories={categories}
              Banner={SelectedBanner}
              onClose={onClose}
              onSelectCategory={handleSwitchCategory}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default FeaturedDrawer;
