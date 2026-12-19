"use client";

import React from "react";
import { ChevronLeft, ExternalLink, CheckCircle2 } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import {
  AccentHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  SECTION_HEADING_CLASSES,
} from "@/components/ui";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

interface ProjectDetailsClientProps {
  project?: ProjectItem;
}

export default function ProjectDetailsClient({
  project,
}: ProjectDetailsClientProps) {
  if (!project) {
    return (
      <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-28 flex flex-col items-center justify-center gap-4 text-center">
        <h1 className={SECTION_HEADING_CLASSES}>
          Project not found
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The project you are looking for does not exist or has been moved.
        </p>
        <Button href="/projects" variant="outline" size="sm">
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 pt-28 space-y-12">
      {/* Back navigation */}
      <div>
        <Button
          href="/projects"
          variant="ghost"
          size="sm"
          className="gap-1.5 -ml-2"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Projects</span>
        </Button>
      </div>

      {/* Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <AccentHeader
            text={`${project.category} · ${project.year}`}
            blueWidth="4px"
            greenWidth="4px"
            yellowWidth="4px"
            redWidth="4px"
          />

          <h1 className={SECTION_HEADING_CLASSES}>
            {project.title}
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <Badge key={tech} variant="outline">
                {tech}
              </Badge>
            ))}
          </div>

          {project.liveLink && (
            <div className="pt-2">
              <a
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--google-blue)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Preview</span>
              </a>
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <Card className="overflow-hidden p-3 bg-[var(--bg-secondary)]">
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full h-auto max-h-[380px] rounded-xl object-cover object-top"
            />
          </Card>
        </div>
      </div>

      {/* 01 / Overview */}
      <Card className="p-6 sm:p-8 space-y-3">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--google-blue)]">
          01 / Overview
        </span>
        <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
          {project.description}
        </p>
      </Card>

      {/* 02 / Features */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--google-green)]">
            02 / Features
          </span>
          <span className="h-px flex-1 bg-[var(--border-light)]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {project.features.map((feature, index) => (
            <Card key={index} className="p-4 flex items-start gap-3">
              <CheckCircle2
                className="h-4 w-4 shrink-0 mt-0.5"
                style={{ color: GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length] }}
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {feature}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 03 / Strategy */}
      {project.strategies && project.strategies.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--google-yellow)]">
              03 / Architecture &amp; Strategy
            </span>
            <span className="h-px flex-1 bg-[var(--border-light)]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {project.strategies.map((strategy, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{strategy.title}</CardTitle>
                    <span className="font-mono text-xs text-[var(--text-secondary)]/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <CardDescription className="pt-1">
                    {strategy.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 04 / Takeaways */}
      {project.takeaways && project.takeaways.length > 0 && (
        <Card className="p-6 sm:p-8 space-y-3">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--google-blue)]">
            04 / Key Takeaways
          </span>
          <CardContent className="p-0 space-y-3">
            {project.takeaways.map((takeaway, index) => (
              <p
                key={index}
                className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]"
              >
                {takeaway}
              </p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
