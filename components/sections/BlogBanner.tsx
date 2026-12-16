"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { blogs } from "@/data/blogs";
import { Card, Badge, Button } from "@/components/ui";

const BlogBanner: React.FC = () => {
  const featured = blogs[0];
  if (!featured) return null;

  return (
    <section className="w-full bg-[var(--bg-main)] py-12 transition-colors duration-300 sm:py-16 md:py-20">
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16 items-center">
          {/* Left Preview Card */}
          <div className="lg:col-span-7">
            <Link href={`/blog/${featured.slug}`} className="block group">
              <Card className="overflow-hidden transition-colors duration-300 hover:border-[var(--accent-primary)]/60">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--bg-main)]">
                  <img
                    src={featured.img}
                    alt={featured.title}
                    className="h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0"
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
                </div>

                <div className="p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="blue">{featured.category}</Badge>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {featured.date} · {featured.readTime}
                    </span>
                  </div>

                  <h3 className="font-instrument-serif text-2xl sm:text-3xl text-[var(--text-main)] group-hover:text-[var(--accent-primary)] transition-colors">
                    {featured.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {featured.shortDescription}
                  </p>
                </div>
              </Card>
            </Link>
          </div>

          {/* Right Context Column */}
          <div className="lg:col-span-5 space-y-5">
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
