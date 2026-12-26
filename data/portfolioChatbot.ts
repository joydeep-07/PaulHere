import { projects, type ProjectItem } from "./projects";

export type ModelModeId = "auto" | "fast" | "deep" | "projects";
export type ContextModeId = "chat" | "resume" | "projects";

export interface ChatModelOption {
  id: ModelModeId;
  label: string;
  shortLabel: string;
  description: string;
  badge?: string;
}

export interface StarterPromptConfig {
  id: string;
  icon: "projects" | "skills" | "collaboration" | "architecture";
  label: string;
  prompt: string;
}

export interface MentionFilterConfig {
  tag: "@projects" | "@skills" | "@experience" | "@contact" | "@resume";
  label: string;
  description: string;
  samplePrompt: string;
}

export interface PortfolioProjectCardData {
  id: string;
  title: string;
  category: string;
  year: number;
  thumbnail: string;
  shortDescription: string;
  techStack: string[];
  href: string;
  liveLink?: string;
}

export interface PortfolioAssistantResponse {
  text: string;
  projectCards?: PortfolioProjectCardData[];
  followUps?: string[];
}

export interface SavedConversation {
  id: string;
  title: string;
  updatedAt: string;
  modelMode: ModelModeId;
  contextMode: ContextModeId;
  messages: Array<{
    id: string;
    type: "user" | "ai";
    text: string;
    projectCards?: PortfolioProjectCardData[];
    source?: "live" | "local";
    isError?: boolean;
  }>;
}

/**
 * Single source of truth for customizing your Portfolio AI Chatbot UI & knowledge.
 * Edit these values to tailor the assistant for any engineer or designer portfolio.
 */
export const PORTFOLIO_PROFILE = {
  brandTitle: "Portfolio AI",
  ownerName: "Joydeep Paul",
  ownerFirstName: "Joydeep",
  headline: "What's the vibe, Joydeep?",
  subtitle: "Ask me about projects, architecture, skills, or collaboration.",
  role: "Full Stack & AI Engineer",
  location: "India · Remote Friendly",
  availability: "Open to Full-Stack, Frontend & AI Engineering roles",
  education: [
    "Master of Computer Applications (MCA) — Amity University (2026 – 2028)",
    "Bachelor of Computer Applications (BCA) — Kazi Nazrul University (2022 – 2025)",
    "Fullstack Development (MERN) — Kolkata (2024)",
  ],
  email: "joydeeprnp8821@gmail.com",
  websiteUrl: "https://paul-here.vercel.app/",
  contactUrl: "https://paul-here.vercel.app/contact",
  resumeUrl: "/Resume.pdf",
  officialResumeUrl: "https://paul-here.vercel.app/Resume.pdf",
  githubUrl: "https://github.com/joydeep-07",
  linkedinUrl: "https://www.linkedin.com/in/joydeep-paul-06b37926a",
  twitterUrl: "https://x.com/Paul__here",
  instagramUrl: "https://www.instagram.com/mr.paul_16",
  initials: "JP",
  coreStack: {
    frontend: [
      "React 19",
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS",
      "GSAP",
      "Framer Motion",
      "Three.js / WebGL",
      "Redux Toolkit",
    ],
    backend: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "Socket.io",
      "JWT & OAuth",
      "Server-Sent Events (SSE)",
    ],
    aiAndData: [
      "RAG Pipelines",
      "Vector Search & Hybrid BM25",
      "Cross-Encoder Re-ranking",
      "OpenAI / Groq LLM APIs",
      "MongoDB",
      "PostgreSQL / Supabase",
      "Redis",
    ],
  },
} as const;

export const CHAT_MODEL_OPTIONS: readonly ChatModelOption[] = [
  {
    id: "auto",
    label: "Auto",
    shortLabel: "Auto",
    description: "Balances concise answers, code snippets, and project cards",
    badge: "Default",
  },
  {
    id: "fast",
    label: "Fast Q&A",
    shortLabel: "Fast Q&A",
    description: "Crisp, high-signal bullet summaries for quick scanning",
  },
  {
    id: "deep",
    label: "Deep Dive",
    shortLabel: "Deep Dive",
    description: "Detailed system design, trade-offs, and code walkthroughs",
  },
  {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    description: "Surfaces featured builds with interactive project cards",
  },
];

export const CONTEXT_MODE_OPTIONS: readonly {
  id: ContextModeId;
  label: string;
}[] = [
  { id: "chat", label: "Chat" },
  { id: "resume", label: "Resume" },
  { id: "projects", label: "Projects" },
];

export const STARTER_PROMPTS: readonly StarterPromptConfig[] = [
  {
    id: "featured-projects",
    icon: "projects",
    label: "Explore my featured web & AI projects",
    prompt: "@projects Explore my featured web & AI projects",
  },
  {
    id: "experience-stack",
    icon: "skills",
    label: "Summarize my experience & tech stack",
    prompt: "@skills Summarize my experience & tech stack",
  },
  {
    id: "collaborate-hire",
    icon: "collaboration",
    label: "How can we collaborate or hire me?",
    prompt: "@contact How can we collaborate or hire me?",
  },
];

export const STARTER_PROMPTS_BY_MODE: Record<
  ContextModeId,
  readonly StarterPromptConfig[]
> = {
  chat: STARTER_PROMPTS,
  resume: [
    {
      id: "resume-summary",
      icon: "skills",
      label: "Summarize my resume, education & background",
      prompt: "@resume Share a quick resume and education summary",
    },
    {
      id: "resume-stack",
      icon: "architecture",
      label: "Break down my frontend, backend & AI stack",
      prompt: "@skills Break down your core technical stack",
    },
    {
      id: "resume-hire",
      icon: "collaboration",
      label: "Availability, contact details & Resume PDF",
      prompt: "@contact Share availability, contact info, and resume link",
    },
  ],
  projects: [
    {
      id: "proj-lens",
      icon: "architecture",
      label: "Explain Lens LM's hybrid RAG architecture",
      prompt: "Tell me about Lens LM's RAG architecture",
    },
    {
      id: "proj-featured",
      icon: "projects",
      label: "Explore featured AI, Full-Stack & Canvas builds",
      prompt: "@projects Explore my featured web & AI projects",
    },
    {
      id: "proj-neurocare",
      icon: "skills",
      label: "Walk through NeuroCare & Palette X builds",
      prompt: "Tell me about NeuroCare and Palette X projects",
    },
  ],
};

export const MENTION_FILTERS: readonly MentionFilterConfig[] = [
  {
    tag: "@projects",
    label: "Projects",
    description: "Browse featured AI, Full-Stack & Frontend builds",
    samplePrompt: "@projects Show featured web and AI builds",
  },
  {
    tag: "@skills",
    label: "Skills & Stack",
    description: "Frontend, Backend, Motion & AI engineering toolkit",
    samplePrompt: "@skills What is your core tech stack?",
  },
  {
    tag: "@experience",
    label: "Experience",
    description: "Education, engineering focus & production highlights",
    samplePrompt: "@experience Walk through your background & milestones",
  },
  {
    tag: "@contact",
    label: "Contact & Hire",
    description: "Email, LinkedIn, GitHub & collaboration availability",
    samplePrompt: "@contact How can I reach out or hire Joydeep?",
  },
  {
    tag: "@resume",
    label: "Resume PDF",
    description: "Quick summary + direct link to downloadable resume",
    samplePrompt: "@resume Share a summary and resume download link",
  },
];

export const DEFAULT_FOLLOW_UPS: readonly string[] = [
  "Tell me about Lens LM's RAG architecture",
  "Show code for a streaming SSE chat hook",
  "Compare NeuroCare and Palette X",
  "How can I download Joydeep's resume?",
];

export const INITIAL_SAVED_CONVERSATIONS: readonly SavedConversation[] = [
  {
    id: "sample-rag-architecture",
    title: "Lens LM RAG & Streaming Architecture",
    updatedAt: "Recent",
    modelMode: "deep",
    contextMode: "resume",
    messages: [
      {
        id: "seed-u-1",
        type: "user",
        text: "@projects How is Lens LM architected under the hood?",
      },
      {
        id: "seed-a-1",
        type: "ai",
        text: `### Lens LM — Hybrid RAG & Real-Time Streaming

**Lens LM** grounds LLM answers in verified private documents using a multi-stage retrieval pipeline. It begins by ingesting PDFs, Markdown files, and web URLs, splitting them into recursive overlapping chunks to preserve context.

For every query, it runs hybrid retrieval that combines dense vector similarity with sparse BM25 keyword matching. A cross-encoder re-ranker then filters the top candidates before injecting inline citations into the prompt, and tokens stream incrementally to the React workspace via Server-Sent Events (SSE) for low perceived latency.`,
        projectCards: [toProjectCard(projects[0])],
      },
    ],
  },
  {
    id: "sample-hire-summary",
    title: "Quick Recruiter Overview",
    updatedAt: "Saved",
    modelMode: "fast",
    contextMode: "chat",
    messages: [
      {
        id: "seed-u-2",
        type: "user",
        text: "@skills Summarize Joydeep's engineering profile",
      },
      {
        id: "seed-a-2",
        type: "ai",
        text: `**${PORTFOLIO_PROFILE.ownerName}** is a **${PORTFOLIO_PROFILE.role}** specializing in high-craft React 19, Next.js 16, TypeScript, Tailwind CSS, GSAP, Framer Motion, and WebGL/Three.js interfaces paired with scalable Node.js, Express, MongoDB, and Supabase backends. He also builds applied AI workflows using hybrid RAG and SSE streaming, and is currently **${PORTFOLIO_PROFILE.availability.toLowerCase()}**.`,
      },
    ],
  },
];

function toProjectCard(project: ProjectItem): PortfolioProjectCardData {
  return {
    id: project.id,
    title: project.title,
    category: project.category,
    year: project.year,
    thumbnail: project.thumbnail,
    shortDescription: project.shortDescription,
    techStack: project.techStack.slice(0, 5),
    href: `/project/${project.id}`,
    liveLink: project.liveLink || undefined,
  };
}

export function getFeaturedProjectCards(limit = 3): PortfolioProjectCardData[] {
  return projects.slice(0, limit).map(toProjectCard);
}

/**
 * Returns project cards ONLY when the user's question is explicitly related
 * to projects or specific portfolio builds.
 */
export function matchPortfolioProjects(
  query: string,
  modelMode: ModelModeId,
): PortfolioProjectCardData[] | undefined {
  const q = query.toLowerCase();

  const directMatches = projects.filter((p) => {
    const slugWords = p.id.replace(/-/g, " ");
    if (q.includes(slugWords) || q.includes(p.title.toLowerCase())) {
      return true;
    }
    if (p.id === "lens-lm" && (q.includes("lens") || q.includes("rag"))) {
      return true;
    }
    if (p.id === "palette-x" && (q.includes("palette") || q.includes("canvas") || q.includes("paint"))) {
      return true;
    }
    if (p.id === "neurocare" && (q.includes("neurocare") || q.includes("healthcare"))) {
      return true;
    }
    if (
      p.id === "ancestral-records" &&
      (q.includes("ancestral") || q.includes("ancestry") || q.includes("family tree"))
    ) {
      return true;
    }
    if (p.id === "lightloom" && (q.includes("lightloom") || q.includes("webgl"))) {
      return true;
    }
    if (p.id === "whatsapp-clone" && q.includes("whatsapp")) {
      return true;
    }
    if (p.id === "rentease" && q.includes("rentease")) {
      return true;
    }
    return false;
  });

  if (directMatches.length > 0) {
    return directMatches.slice(0, 3).map(toProjectCard);
  }

  const isGeneralProjectQuery =
    q.includes("@projects") ||
    /\bprojects?\b/.test(q) ||
    /\bcase stud(y|ies)\b/.test(q) ||
    /\bfeatured builds?\b/.test(q) ||
    /\bfeatured work\b/.test(q) ||
    /\bshow (me )?(your )?work\b/.test(q) ||
    /\bwhat (have you|did you) (build|built)\b/.test(q);

  if (isGeneralProjectQuery) {
    return getFeaturedProjectCards(modelMode === "deep" ? 4 : 3);
  }

  return undefined;
}

/**
 * Builds a concise grounded portfolio context snippet derived from local portfolio
 * data (`projects`, `PORTFOLIO_PROFILE`) to include with the backend conversation.
 */
export function buildLocalPortfolioContext(params: {
  query: string;
  modelMode: ModelModeId;
  contextMode: ContextModeId;
}): string {
  const { query, modelMode, contextMode } = params;
  const matched =
    matchPortfolioProjects(query, modelMode) ?? getFeaturedProjectCards(3);
  const projectSummary = matched
    .map(
      (p) =>
        `- ${p.title} (${p.year}, ${p.category}): ${p.shortDescription} [Stack: ${p.techStack.join(", ")}]`,
    )
    .join("\n");

  const styleHint =
    modelMode === "fast"
      ? "Keep the response concise and easy to read in 1–2 short paragraphs."
      : modelMode === "deep"
        ? "Provide an in-depth technical breakdown written in clear paragraphs, with code snippets if helpful."
        : contextMode === "resume"
          ? "Focus on resume highlights, education, skills, and engineering background in natural paragraph format."
          : contextMode === "projects"
            ? "Focus on shipped projects, architecture, and technical implementation details in natural paragraph format."
            : "Be conversational, clear, and accurate in natural paragraph format.";

  return [
    `[Portfolio Source Context for ${PORTFOLIO_PROFILE.ownerName} (${PORTFOLIO_PROFILE.role})]`,
    `Official Website: ${PORTFOLIO_PROFILE.websiteUrl} (Always use https://paul-here.vercel.app/ as Joydeep's official portfolio URL for contacting him, downloading his resume, and browsing his work; never use paulhere.netlify.app.)`,
    `Availability: ${PORTFOLIO_PROFILE.availability}`,
    `Education: ${PORTFOLIO_PROFILE.education.join(" | ")}`,
    `Core Stack: ${PORTFOLIO_PROFILE.coreStack.frontend.join(", ")}; ${PORTFOLIO_PROFILE.coreStack.backend.join(", ")}; ${PORTFOLIO_PROFILE.coreStack.aiAndData.join(", ")}`,
    `Contact: Website ${PORTFOLIO_PROFILE.websiteUrl} | Contact Page ${PORTFOLIO_PROFILE.contactUrl} | Email ${PORTFOLIO_PROFILE.email} | GitHub ${PORTFOLIO_PROFILE.githubUrl} | LinkedIn ${PORTFOLIO_PROFILE.linkedinUrl} | Resume ${PORTFOLIO_PROFILE.officialResumeUrl}`,
    `Relevant Projects:\n${projectSummary}`,
    `Markdown Formatting Rules: Always try to answer in clear, natural paragraph format rather than heavy bullet lists or tables. Use Markdown tables very rarely—only when strictly necessary for a simple comparison or key-value pair—and if you do use a table, include a maximum of 2 columns (never 3 or more columns). Leave blank lines around headings, paragraphs, blockquotes, and fenced code blocks. Always specify a language on fenced code blocks (e.g. \`\`\`ts). Format URLs and emails as clickable Markdown links ([Label](https://...) and [email](mailto:email)) with no space between ] and (. Always use ${PORTFOLIO_PROFILE.websiteUrl} for Joydeep's portfolio links, ${PORTFOLIO_PROFILE.contactUrl} for contact, and ${PORTFOLIO_PROFILE.officialResumeUrl} for his resume. Never emit raw HTML tags or legacy netlify.app URLs.`,
    `Response Style Guidance: ${styleHint}`,
  ].join("\n");
}

/**
 * Generates an out-of-the-box portfolio assistant reply with markdown,
 * optional code snippets, and interactive project cards based on prompt intent,
 * `@mentions`, selected `modelMode`, and `contextMode`.
 */
export function generatePortfolioReply(params: {
  query: string;
  modelMode: ModelModeId;
  contextMode: ContextModeId;
}): PortfolioAssistantResponse {
  const raw = params.query.trim();
  const q = raw.toLowerCase();
  const isDeep = params.modelMode === "deep";
  const isFast = params.modelMode === "fast";

  // 1. Specific project queries
  if (q.includes("lens") || q.includes("rag") || q.includes("vector") || q.includes("sse")) {
    const lens = projects.find((p) => p.id === "lens-lm") ?? projects[0];
    return {
      text: isFast
        ? `### ${lens.title} (${lens.year})

**${lens.title}** is an ${lens.category.toLowerCase()} designed to eliminate hallucinations via hybrid RAG. Its pipeline flows from multi-format ingestion and overlapping chunking into combined vector and BM25 search, followed by cross-encoder re-ranking and SSE token streaming, built with ${lens.techStack.slice(0, 6).join(", ")}.`
        : `### ${lens.title} — ${lens.category}

${lens.description}

#### Key Engineering Highlights

Under the hood, **hybrid search** pairs dense semantic embeddings with BM25 lexical scoring so both conceptual queries and exact identifiers hit reliably. A cross-encoder re-ranker then prunes noisy chunks before prompt synthesis and attaches clickable inline source citations, while real-time **Server-Sent Events (SSE)** stream tokens smoothly without blocking the UI.

\`\`\`ts
// Simplified hybrid retrieval & SSE stream loop
async function streamGroundedAnswer(query: string, sendToken: (t: string) => void) {
  const [semantic, lexical] = await Promise.all([
    vectorIndex.search(query, { topK: 12 }),
    bm25Index.search(query, { topK: 12 }),
  ]);
  const ranked = await crossEncoder.rerank(query, mergeUnique(semantic, lexical), 5);
  return llm.stream({ prompt: buildCitedPrompt(query, ranked), onToken: sendToken });
}
\`\`\``,
      projectCards: [toProjectCard(lens)],
      followUps: [
        "Show other full-stack projects",
        "What is Joydeep's backend stack?",
        "How can I hire Joydeep?",
      ],
    };
  }

  if (q.includes("palette") || q.includes("canvas") || q.includes("paint")) {
    const palette = projects.find((p) => p.id === "palette-x") ?? projects[1];
    return {
      text: `### ${palette.title} — ${palette.category}

${palette.description}

Its rendering engine separates document layer state from the HTML5 Canvas pipeline so brush strokes, shapes, selection transforms, and undo/redo history stay responsive. When saving artwork, an export pipeline composites layers onto a flattened export canvas for **PNG**, **JPEG**, and **WebP** downloads.`,
      projectCards: [toProjectCard(palette)],
      followUps: [
        "Tell me about LightLoom WebGL",
        "Summarize Joydeep's frontend skills",
        "@projects Show all featured builds",
      ],
    };
  }

  if (q.includes("neurocare") || q.includes("health") || q.includes("doctor")) {
    const neuro = projects.find((p) => p.id === "neurocare") ?? projects[2];
    return {
      text: `### ${neuro.title} — ${neuro.category}

${neuro.description}

For patient workflows, **AI symptom triage** analyzes input with Groq LLM workflows and grounds specialist recommendations in verified platform doctor profiles. Access is secured with Email OTP, Google OAuth, and JWT role separation across Patient, Doctor, and Admin portals, alongside Cloudinary medical report uploads and downloadable A4 digital prescriptions generated via React PDF.`,
      projectCards: [toProjectCard(neuro)],
      followUps: [
        "Explore Lens LM RAG platform",
        "@skills View full-stack technologies",
        "@contact Reach out to Joydeep",
      ],
    };
  }

  if (q.includes("lightloom") || q.includes("webgl") || q.includes("three")) {
    const light = projects.find((p) => p.id === "lightloom");
    if (light) {
      return {
        text: `### ${light.title} — ${light.category}

${light.description}

It is built using ${light.techStack.join(", ")}.`,
        projectCards: [toProjectCard(light)],
        followUps: [
          "What motion libraries does Joydeep use?",
          "@projects Show featured projects",
          "@contact Collaborate on an interactive site",
        ],
      };
    }
  }

  // 2. @projects or general project inquiry
  if (
    q.includes("@projects") ||
    /\bprojects?\b/.test(q) ||
    /\bwhat (have you|did you) (build|built)\b/.test(q) ||
    /\bfeatured work\b/.test(q)
  ) {
    const featured = projects.slice(0, isDeep ? 4 : 3).map(toProjectCard);
    return {
      text: isFast
        ? `Here are **${PORTFOLIO_PROFILE.ownerFirstName}'s** standout builds spanning **AI/RAG**, **Full-Stack MERN**, and **Interactive Canvas/WebGL** engineering.`
        : `### Featured Web & AI Builds

${PORTFOLIO_PROFILE.ownerFirstName} focuses on shipping production-grade products that blend **crisp motion & UI craft** with **resilient backend & AI architecture**.

Highlights include **Lens LM**, an enterprise RAG knowledge engine with hybrid vector and BM25 search plus SSE token streaming; **Palette X**, a browser-native HTML5 Canvas and vector painting studio with multi-format export; and **NeuroCare**, an AI-powered healthcare platform with symptom triage, RBAC portals, and A4 PDF prescriptions. Select any card below to inspect architecture notes, features, and live demos.`,
      projectCards: featured,
      followUps: [
        "Tell me about Lens LM's RAG architecture",
        "Compare NeuroCare and Palette X",
        "@skills Summarize tech stack",
      ],
    };
  }

  // 3. @skills / tech stack
  if (
    q.includes("@skills") ||
    q.includes("skill") ||
    q.includes("stack") ||
    q.includes("tech") ||
    q.includes("language") ||
    q.includes("framework")
  ) {
    const { frontend, backend, aiAndData } = PORTFOLIO_PROFILE.coreStack;
    return {
      text: isFast
        ? `### Core Stack

On the **frontend**, ${PORTFOLIO_PROFILE.ownerFirstName} works with ${frontend.join(", ")}. On the **backend**, he uses ${backend.join(", ")}, and for **AI & data**, he builds with ${aiAndData.join(", ")}.`
        : `### Technical Stack & Engineering Toolkit

${PORTFOLIO_PROFILE.ownerName} builds end-to-end digital products with a strong emphasis on **type safety**, **60fps motion**, and **applied AI workflows**.

For **frontend & motion**, he works primarily with ${frontend.join(", ")}. His **backend & realtime** toolkit includes ${backend.join(", ")}, while his **AI & database** stack spans ${aiAndData.join(", ")}.

${
  isDeep
    ? `\`\`\`tsx
// Typical production Next.js + TypeScript UI architecture
// - App Router Server Components for metadata & static shell
// - Framer Motion + GSAP for choreographed transitions
// - Strictly typed data contracts + accessible keyboard navigation
\`\`\``
    : ""
}`,
      followUps: [
        "@projects Explore featured builds",
        "@experience Share background & education",
        "@resume Download resume PDF",
      ],
    };
  }

  // 4. @experience / background / who
  if (
    q.includes("@experience") ||
    q.includes("experience") ||
    q.includes("education") ||
    q.includes("study") ||
    q.includes("background") ||
    q.includes("who is") ||
    q.includes("about")
  ) {
    return {
      text: `### About ${PORTFOLIO_PROFILE.ownerName}

${PORTFOLIO_PROFILE.ownerName} is a **${PORTFOLIO_PROFILE.role}** currently **${PORTFOLIO_PROFILE.availability.toLowerCase()}**. His academic and training milestones include a ${PORTFOLIO_PROFILE.education.join(", ")}.

In his engineering work, he focuses on designing **minimalist, high-contrast interfaces** with GSAP, Framer Motion, and Tailwind CSS, building **full-stack MERN & Next.js platforms** with role-based auth, real-time sockets, and cloud storage, and engineering **RAG assistants and LLM workflows** grounded in private data with transparent citations.`,
      followUps: [
        "@projects See real projects",
        "@skills View technical stack",
        "@contact Hire or collaborate",
      ],
    };
  }

  // 5. @resume
  if (q.includes("@resume") || q.includes("resume") || q.includes("cv")) {
    return {
      text: `### Resume & Quick Summary

You can access ${PORTFOLIO_PROFILE.ownerFirstName}'s full background via his **[Download Resume (PDF)](${PORTFOLIO_PROFILE.resumeUrl})** or browse his **[Official Portfolio](${PORTFOLIO_PROFILE.websiteUrl})**.

At a glance, he specializes in full-stack web engineering (Next.js, React, Node.js) and applied AI (RAG, vector search, SSE streaming). He is pursuing an MCA at Amity University (2026–2028) after completing his BCA at Kazi Nazrul University (2022–2025), and is currently **${PORTFOLIO_PROFILE.availability.toLowerCase()}**.`,
      followUps: [
        "@contact Get email & social links",
        "@projects Explore featured projects",
        "@skills Summarize tech stack",
      ],
    };
  }

  // 6. @contact / hire / collaborate
  if (
    q.includes("@contact") ||
    q.includes("contact") ||
    q.includes("hire") ||
    q.includes("collaborate") ||
    q.includes("email") ||
    q.includes("reach") ||
    q.includes("github") ||
    q.includes("linkedin")
  ) {
    return {
      text: `### Collaborate or Hire ${PORTFOLIO_PROFILE.ownerFirstName}

${PORTFOLIO_PROFILE.ownerFirstName} is currently **${PORTFOLIO_PROFILE.availability.toLowerCase()}** — open to product engineering roles, freelance full-stack/AI builds, and interactive frontend collaborations.

You can reach him directly by email at [${PORTFOLIO_PROFILE.email}](mailto:${PORTFOLIO_PROFILE.email}) or through the [Contact Page](/contact), and browse his work on his [Official Website](${PORTFOLIO_PROFILE.websiteUrl}) or [Resume PDF](${PORTFOLIO_PROFILE.resumeUrl}). He is also active on [GitHub](${PORTFOLIO_PROFILE.githubUrl}), [LinkedIn](${PORTFOLIO_PROFILE.linkedinUrl}), and [X / Twitter](${PORTFOLIO_PROFILE.twitterUrl}).`,
      followUps: [
        "@projects Explore featured builds",
        "@skills Summarize tech stack",
        "@resume Share resume summary",
      ],
    };
  }

  // 7. Code / Architecture example query
  if (q.includes("code") || q.includes("hook") || q.includes("example") || q.includes("snippet")) {
    return {
      text: `### Clean Frontend Streaming Hook Pattern

Here is a lightweight, abort-safe pattern ${PORTFOLIO_PROFILE.ownerFirstName} uses for responsive AI interfaces:

\`\`\`tsx
export function useAbortableRequest() {
  const controllerRef = useRef<AbortController | null>(null);

  const run = async <T,>(task: (signal: AbortSignal) => Promise<T>) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      return await task(controller.signal);
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  };

  return { run, cancel: () => controllerRef.current?.abort() };
}
\`\`\`

Want to see how this connects with **Lens LM** or the **Portfolio AI UI**?`,
      followUps: [
        "Tell me about Lens LM's RAG architecture",
        "@projects Browse all featured builds",
        "@skills See full tech stack",
      ],
    };
  }

  // 8. Friendly fallback covering any general greeting or open question
  return {
    text: `Hey there! I'm **${PORTFOLIO_PROFILE.brandTitle}**, trained on **${PORTFOLIO_PROFILE.ownerName}'s** portfolio, engineering case studies, and technical stack.

Ask me about **projects** (\`@projects\`) like **Lens LM**, **Palette X**, and **NeuroCare**, explore his **skills** (\`@skills\`) across React 19, Next.js 16, TypeScript, Node.js, GSAP, WebGL, and RAG systems, or dive into his **experience** (\`@experience\`). If you'd like to collaborate or hire him (\`@contact\`), I can also share his email, social links, and [Resume PDF](${PORTFOLIO_PROFILE.resumeUrl}).`,
    followUps: [...DEFAULT_FOLLOW_UPS].slice(0, 3),
  };
}
