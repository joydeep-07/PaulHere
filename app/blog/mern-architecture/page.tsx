import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import {
  AccentHeader,
  Badge,
  Button,
  Card,
  SECTION_HEADING_CLASSES,
  SECTION_SUBHEADING_CLASSES,
} from "@/components/ui";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
] as const;

export const metadata: Metadata = {
  title: "MERN Architecture",
  description:
    "As of 2026, how MERN continues to evolve with AI, edge computing, TypeScript, and modern full-stack patterns.",
};

const sections = [
  {
    number: "01",
    label: "Overview",
    title: "Why MERN still leads",
    paragraphs: [
      "In 2026, the MERN stack — MongoDB, Express.js, React, and Node.js — continues to thrive as one of the most versatile full-stack JavaScript ecosystems. Far from being limited to simple CRUD applications, MERN has matured into a foundation for intelligent, high-performance web experiences.",
      "The single-language advantage of JavaScript, increasingly paired with TypeScript, reduces context switching and allows developers to move efficiently between frontend and backend development without sacrificing maintainability.",
    ],
  },
  {
    number: "02",
    label: "Evolution",
    title: "From traditional to modern MERN",
    paragraphs: [
      "Modern applications increasingly combine traditional MERN concepts with frameworks such as Next.js. Features like server rendering, partial prerendering, and modern build tooling reduce client-side JavaScript while improving perceived speed.",
      "MongoDB, Node.js, React, APIs, and JavaScript remain core building blocks underneath newer rendering and deployment strategies.",
    ],
  },
  {
    number: "03",
    label: "AI Integration",
    title: "Building intelligent applications",
    paragraphs: [
      "AI integration is one of the biggest shifts in modern full-stack development. MongoDB acts as a flexible data and vector retrieval layer, Node.js handles concurrent streaming API workloads, and React drives dynamic AI interfaces.",
      "Combining vector search with structured APIs makes it straightforward to build AI assistants, semantic search tools, and domain-grounded workflows.",
    ],
  },
  {
    number: "04",
    label: "Performance",
    title: "Moving toward the edge",
    paragraphs: [
      "Performance and distribution patterns have shifted toward edge-first and serverless architectures alongside server rendering, caching, and efficient API design.",
      "The guiding principle remains choosing architecture based on concrete product requirements rather than hype.",
    ],
  },
];

const architecturePractices = [
  "Feature-based structure",
  "Service & controller layers",
  "API-first development",
  "Docker & CI/CD",
  "TanStack Query / Redux Toolkit",
  "Type-safe validation & schemas",
];

export default function MernArchitecturePage() {
  return (
    <article className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 pt-28 space-y-12">
      <div>
        <Button href="/blogs" variant="ghost" size="sm" className="gap-1.5 -ml-2">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Articles</span>
        </Button>
      </div>

      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <AccentHeader
            text="MERN Architecture"
            blueWidth="4px"
            greenWidth="4px"
            yellowWidth="4px"
            redWidth="4px"
          />
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            Feb 2026 · 8 min read
          </span>
        </div>

        <h1 className={SECTION_HEADING_CLASSES}>
          Latest Insights on{" "}
          <span className="text-[var(--google-yellow)]">
            MERN Architecture
          </span>
        </h1>

        <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          As of 2026, how MERN continues to evolve with AI, edge computing,
          TypeScript, and modern full-stack engineering patterns.
        </p>

        <div className="flex flex-wrap gap-2">
          {["TypeScript-First", "Edge & Serverless Ready", "AI-Native Patterns"].map(
            (tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ),
          )}
        </div>
      </header>

      <Card className="overflow-hidden p-3">
        <img
          src="/blog/stack.jpg"
          alt="MERN Architecture"
          className="w-full h-auto max-h-[460px] rounded-xl object-contain"
        />
      </Card>

      <div className="space-y-8">
        {sections.map((section, index) => (
          <Card key={section.number} className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <span
                className="font-mono text-xs uppercase tracking-[0.2em]"
                style={{ color: GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length] }}
              >
                {section.number} / {section.label}
              </span>
            </div>
            <h2 className={SECTION_SUBHEADING_CLASSES}>
              {section.title}
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Card>
        ))}

        <Card className="p-6 sm:p-8 space-y-5">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--google-blue)]">
            05 / Architecture Best Practices
          </span>
          <h2 className="font-instrument-serif text-2xl sm:text-3xl text-[var(--text-main)]">
            Building for scale
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {architecturePractices.map((practice, index) => (
              <div
                key={practice}
                className="flex items-center gap-3 rounded-xl border border-[var(--border-light)] bg-[var(--bg-main)] px-4 py-3"
              >
                <span
                  className="font-mono text-xs"
                  style={{ color: GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length] }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[var(--text-main)]">
                  {practice}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </article>
  );
}
