"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { blogs } from "@/data/blogs";
import { Card, Badge, Button } from "@/components/ui";

const BlogBanner: React.FC = () => {
  const featured = blogs[0];
  if (!featured) return null;

  return (
    <section className="w-full bg-[var(--bg-main)] py-12 transition-colors duration-300 sm:py-16 md:py-20">
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16 items-center">
          {/* Left Preview Card (Compact & Styled) */}
          <div className="lg:col-span-6 flex justify-center lg:justify-start">
            <Link
              href={`/blog/${featured.slug}`}
              className="group block w-full max-w-lg"
            >
              <Card className="relative overflow-hidden rounded-sm transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-primary)]/50 hover:shadow-xl">
                {/* Expanding Top Accent Line */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-20 h-[2px] w-0 bg-[var(--accent-primary)] transition-all duration-300 ease-out group-hover:w-full"
                />

                {/* L-Shaped Corner Borders */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-20 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 border-[var(--accent-primary)]/60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 z-20 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 border-[var(--accent-primary)]/60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 z-20 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 border-[var(--accent-primary)]/60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 z-20 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 border-[var(--accent-primary)]/60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                />

                {/* Compact Media Frame */}
                <div className="relative aspect-[16/8.5] w-full overflow-hidden bg-[var(--bg-main)] border-b border-[var(--border-light)]/60">
                  <img
                    src={featured.img}
                    alt={featured.title}
                    className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                      featured.videoPreview ? "group-hover:opacity-0" : ""
                    }`}
                  />
                  {featured.videoPreview && (
                    <video
                      src={featured.videoPreview}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                  )}

                  {/* Subtle Bottom Vignette + Floating Telemetry */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                  <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-sm border border-white/15 bg-black/55 px-2 py-0.5 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
                    <span className="font-mono text-[9px] uppercase tracking-widest text-white/90">
                      Featured
                    </span>
                  </div>

                  <div className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-sm border border-white/15 bg-black/55 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[var(--accent-primary)] group-hover:bg-[var(--accent-primary)] group-hover:text-black">
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>

                {/* Tighter Content Body */}
                <div className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="blue" className="text-[10px]">
                      {featured.category}
                    </Badge>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {featured.date} · {featured.readTime}
                    </span>
                  </div>

                  <h3 className="font-instrument-serif text-xl sm:text-2xl leading-snug text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors line-clamp-2">
                    {featured.title}
                  </h3>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {featured.shortDescription}
                  </p>
                </div>
              </Card>
            </Link>
          </div>

          {/* Right Context Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                Engineering Notes
              </span>
              <span className="h-px w-10 bg-[var(--google-blue)]" />
            </div>

            <h2 className="font-instrument-serif text-4xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-5xl">
              Latest insights on{" "}
              <span className="text-[var(--google-blue)]">
                MERN architecture
              </span>
              .
            </h2>

            <p className="text-xs leading-[1.85] text-[var(--text-secondary)] sm:text-sm">
              Practical write-ups covering full-stack architecture, TypeScript
              patterns, authentication workflows, AI integration, and scalable
              production systems.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {featured.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                href={`/blog/${featured.slug}`}
                variant="primary"
                size="sm"
                className="gap-2 text-white"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read Article</span>
              </Button>

              <Button
                href="/blogs"
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <span>All Articles</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogBanner;
