export interface TrackHighlight {
  title: string;
  description: string;
}

export interface TrackResourceLink {
  label: string;
  description: string;
  href: string;
  kind: "blog" | "chat" | "contact";
  blogSlug?: string;
}

export interface PortfolioCategory {
  id: "frontend" | "backend" | "ai" | "database";
  title: string;
  count: string;
  location: string;
  description: string;
  image: string;
  timeline: string;
  focusArea: string;
  overview: string;
  capabilities: readonly string[];
  stack: readonly string[];
  architectureHighlights: readonly TrackHighlight[];
  featuredProjectIds: readonly string[];
  resource: TrackResourceLink;
  ctaLabel: string;
}

export type CategoryId = PortfolioCategory["id"];

export const CATEGORIES: readonly PortfolioCategory[] = [
  {
    id: "frontend",
    title: "Frontend Engineering",
    count: "24+ projects",
    location: "React, Next.js & TypeScript",
    description:
      "Responsive web interfaces, design systems, interactive motion, and accessible client applications.",
    image:
      "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQU5JPZ_ylJW4RMOIcwkCJYKljVT22fj1Z8J6xpcqISHaKBAlhv6U6hTbPuvLyuIKcPjoPjLrcRVp0oSlc",
    timeline: "2021 – 2026",
    focusArea: "UI Systems & Motion",
    overview:
      "Focused on building fast, responsive interfaces that balance crisp typography, modular component architecture, and purposeful motion across desktop, tablet, and mobile viewports.",
    capabilities: [
      "Component-driven design systems built with React, Next.js, TypeScript, and Tailwind CSS.",
      "Choreographed scroll animations, transitions, and micro-interactions with GSAP and Framer Motion.",
      "Browser-native graphics pipelines using HTML5 Canvas, WebGL, Three.js, and custom GLSL shaders.",
      "Theme-aware layouts using CSS custom properties with responsive, accessible UI states.",
    ],
    stack: [
      "Next.js",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "GSAP",
      "Framer Motion",
      "HTML5 Canvas",
      "WebGL",
      "Three.js",
      "React Router",
      "Vite",
    ],
    architectureHighlights: [
      {
        title: "Composable UI Architecture",
        description:
          "Separates reusable design primitives, typed data modules, and view state so new pages and features stay predictable to maintain.",
      },
      {
        title: "Interactive Rendering & Export",
        description:
          "Decouples canvas and scene state from rendering loops for smooth drawing, undo/redo history, shader effects, and multi-format export.",
      },
      {
        title: "Responsive & Theme-Ready Styling",
        description:
          "Uses semantic CSS tokens for light and dark themes with fluid layouts tuned from compact mobile screens to wide desktops.",
      },
    ],
    featuredProjectIds: [
      "palette-x",
      "lightloom",
      "school-website",
      "rentease",
      "bharat-vraman",
      "book-my-ticket",
    ],
    resource: {
      label: "Start a frontend collaboration",
      description:
        "Need a responsive web app, design system, or interactive product interface? Reach out directly via the contact page.",
      href: "/contact",
      kind: "contact",
    },
    ctaLabel: "Explore more projects",
  },
  {
    id: "backend",
    title: "Backend & API Systems",
    count: "18+ projects",
    location: "Node.js, Express & REST APIs",
    description:
      "Scalable server architectures, authentication flows, background workers, and cloud deployment pipelines.",
    image:
      "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcTJwsL0qfHTo1mOu-OD2oOuzW4ukozId1Kl4faiGasH7jFNqMLAprFyz_Gqt_yI2UXZ_w-q4_kvgkH8NT4",
    timeline: "2022 – 2026",
    focusArea: "APIs & Auth Flows",
    overview:
      "Engineered around modular Express and Node.js services that enforce clear authorization boundaries, handle real-time messaging and streaming responses, and integrate cleanly with third-party platforms.",
    capabilities: [
      "RESTful API design with structured routes, controllers, middleware, and service layers.",
      "Multi-layered authentication with JWT sessions, Google OAuth, Email OTP, and role-based access control.",
      "Real-time communication via Socket.io messaging and Server-Sent Events (SSE) token streaming.",
      "Cloud asset uploads, transactional emails, and server-side PDF generation workflows.",
    ],
    stack: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT Authentication",
      "Google OAuth",
      "Email OTP",
      "Socket.io",
      "Cloudinary",
      "Nodemailer",
      "Role-Based Authentication",
    ],
    architectureHighlights: [
      {
        title: "Role-Based Access Boundaries",
        description:
          "Protects patient, doctor, admin, and user workflows behind strict JWT validation and per-role middleware checks.",
      },
      {
        title: "Decoupled Processing & Streaming",
        description:
          "Keeps heavy tasks like document parsing and embedding generation separate from low-latency chat and REST endpoints.",
      },
      {
        title: "Controlled Domain Workflows",
        description:
          "Models real-world approvals, slot availability checks, and confirmation emails explicitly in server-side business logic.",
      },
    ],
    featuredProjectIds: [
      "neurocare",
      "whatsapp-clone",
      "lens-lm",
      "keep-notes",
      "medcare",
    ],
    resource: {
      label: "Read MERN Architecture Notes",
      description:
        "Deep dive into structuring scalable full-stack MERN applications with clean service layers and auth patterns.",
      href: "/blog/mern-architecture",
      kind: "blog",
      blogSlug: "mern-architecture",
    },
    ctaLabel: "Explore more projects",
  },
  {
    id: "ai",
    title: "AI & RAG Applications",
    count: "8+ builds",
    location: "RAG Pipelines, LLMs & Voice",
    description:
      "Retrieval-augmented generation assistants, document search workflows, and API-driven AI features.",
    image:
      "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQuuiZrcgNmBwTyDM-FAGUsXAVX2DS-cXlNYzUUIU_AcDIWiXFW-aGq4DRVHsbsjgBhAhhAZb7fGWec8aM",
    timeline: "2024 – 2026",
    focusArea: "RAG & Grounded LLMs",
    overview:
      "Built to turn LLMs from general-purpose chatbots into grounded, reliable product features—combining document ingestion, hybrid retrieval, inline citations, and streaming user experiences.",
    capabilities: [
      "Multi-format document ingestion with recursive overlapping text chunking and vector embeddings.",
      "Hybrid retrieval combining dense semantic vector search with BM25 keyword matching.",
      "Cross-encoder re-ranking and context window tuning to ground answers with inline source citations.",
      "Streaming conversational interfaces via SSE with multi-turn memory and LLM API integrations.",
    ],
    stack: [
      "RAG",
      "Vector Database",
      "OpenAI API",
      "Groq API",
      "LLM Integrations",
      "Python",
      "Node.js",
      "Express.js",
      "React.js",
    ],
    architectureHighlights: [
      {
        title: "Ingestion → Hybrid Retrieval → Synthesis",
        description:
          "Documents are split with overlap to preserve context, indexed for semantic and keyword lookup, then re-ranked before prompting.",
      },
      {
        title: "Grounded Domain Recommendations",
        description:
          "Anchors AI outputs in verified platform records—such as cited documents in Lens LM or verified doctor profiles in NeuroCare.",
      },
      {
        title: "Low-Latency Streaming UX",
        description:
          "Streams tokens incrementally over Server-Sent Events into markdown-capable chat workspaces with conversation state tracking.",
      },
    ],
    featuredProjectIds: ["lens-lm", "neurocare", "whatsapp-clone"],
    resource: {
      label: "Try Portfolio AI Assistant",
      description:
        "Chat directly with the portfolio assistant about RAG pipelines, Lens LM architecture, and shipped AI features.",
      href: "/chat",
      kind: "chat",
    },
    ctaLabel: "Explore more projects",
  },
  {
    id: "database",
    title: "Database Architecture",
    count: "14+ schemas",
    location: "PostgreSQL, MongoDB & Redis",
    description:
      "Relational and document data modeling, indexing strategies, caching layers, and distributed storage.",
    image:
      "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRlotS0FzO4KMPcL4X3OEkw9VyAfCqSBhIjpCiT0HEKCWxTbT9j8xjZcxEKn678ZHiXMAMwkI1zaEmvofk",
    timeline: "2022 – 2026",
    focusArea: "Data & Indexing",
    overview:
      "Designs practical data layers tailored to each product's access patterns—spanning document collections in MongoDB, relational schemas in PostgreSQL and MySQL, Supabase platforms, caching with Redis, and vector indexes for AI search.",
    capabilities: [
      "Document and relational schema modeling for multi-role apps, notes, bookings, and conversations.",
      "Vector similarity indexing paired with keyword retrieval metadata for RAG knowledge bases.",
      "Persistent chat history, family profiles, appointment state machines, and media references.",
      "Cloud storage pairing (Cloudinary & Supabase) to keep primary databases lean and responsive.",
    ],
    stack: [
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "Supabase",
      "Redis",
      "Vector Database",
      "Cloudinary",
      "REST APIs",
    ],
    architectureHighlights: [
      {
        title: "Schema Design for Real Workflows",
        description:
          "Models users, roles, bookings, messages, and notes with explicit relationships and lifecycle states rather than ad-hoc blobs.",
      },
      {
        title: "Hybrid Structured & Vector Storage",
        description:
          "Pairs source document metadata and access controls with vector embeddings so private files stay scoped and citable.",
      },
      {
        title: "Lean Media & Document Storage",
        description:
          "Stores binary reports, prescriptions, and profile uploads in dedicated object storage while persisting lightweight references.",
      },
    ],
    featuredProjectIds: [
      "neurocare",
      "lens-lm",
      "whatsapp-clone",
      "keep-notes",
      "medcare",
    ],
    resource: {
      label: "Read MERN Architecture Notes",
      description:
        "See how MongoDB, structured APIs, and modern caching fit together in production full-stack architectures.",
      href: "/blog/mern-architecture",
      kind: "blog",
      blogSlug: "mern-architecture",
    },
    ctaLabel: "Explore more projects",
  },
] as const;

export default CATEGORIES;
