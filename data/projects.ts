export type ProjectBadgeVariant = "green" | "blue" | "yellow" | "red";

export type ProjectCategory = "Full Stack" | "Frontend" | "RAG";
export type ProjectFilterOption = "All Projects" | ProjectCategory;

export const PROJECT_CATEGORIES: readonly ProjectFilterOption[] = [
  "All Projects",
  "Full Stack",
  "Frontend",
  "RAG",
];

export interface ProjectStrategy {
  title: string;
  description: string;
}

export interface ProjectTechGroup {
  label: string;
  items: string[];
}

export interface ProjectArchitecture {
  summary?: string;
  dataFlow?: string[];
  frontend?: string[];
  backend?: string[];
  auth?: string[];
  databaseAndIntegrations?: string[];
  stateManagement?: string[];
  performanceAndScalability?: string[];
}

export interface ProjectProcessStep {
  phase: string;
  title: string;
  description: string;
}

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface ProjectMedia {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  categories: ProjectCategory[];
  year: number;
  thumbnail: string;
  liveLink: string;
  githubLink?: string;
  badgeVariant: ProjectBadgeVariant;
  shortDescription: string;
  description: string;
  techStack: string[];
  features: string[];
  strategies?: ProjectStrategy[];
  takeaways?: string[];
  // Extended case study fields (all optional for graceful fallback)
  role?: string;
  status?: "Live" | "Completed" | "In Progress";
  projectType?: string;
  gallery?: ProjectMedia[];
  problemStatement?: string;
  motivation?: string;
  objectives?: string[];
  techGroups?: ProjectTechGroup[];
  architecture?: ProjectArchitecture;
  developmentProcess?: ProjectProcessStep[];
  challenges?: ProjectChallenge[];
  contributions?: string[];
  futureImprovements?: string[];
}

export const projects: ProjectItem[] = [
  // ANCESTRAL RECORDS
  {
    id: "ancestral-records",
    title: "Ancestral Records",
    category: "Interactive Family Tree & Ancestry Explorer",
    categories: ["Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/anscestral.png",
    liveLink: "https://ancestral-records.vercel.app/",
    badgeVariant: "red",
    role: "Full-Stack Developer",
    status: "Completed",
    projectType: "Full-Stack Real-Time Web App",
    shortDescription:
      "A full-stack, responsive Family Tree & Ancestry Explorer featuring passwordless Email OTP and Google OAuth 2.0 authentication, real-time Socket.IO collaboration, graph-based BFS/LCA relationship calculation, an interactive zoomable mind-map tree with drag-and-drop sibling reordering, and Compass-friendly MongoDB collections.",
    description:
      "Ancestral Records (Family Tree & Ancestry Explorer) is a full-stack JavaScript web application built with React 19, Vite 8, Express 5, Mongoose 8, and Socket.IO—starting with completely empty MongoDB collections and zero hardcoded sample families or seed scripts. It renders an interactive horizontal left-to-right mind-map tree connected by smooth cubic Bézier curves with responsive default zoom (60% on desktop, 40% on mobile), pinch-to-zoom, panning, vertical drag-and-drop sibling reordering persisted via sort_order, and smart paternal-lineage root selection. A graph-based BFS/LCA relationship engine computes exact relationships dynamically from the logged-in user's perspective, paired with a searchable Generation Ledger, shared Research Checklist, living-member privacy rules, email invitations with auto-linking, JSON backup/restore, and dark/light theme transitions.",
    problemStatement:
      "Hardcoding static family trees or relationship labels breaks down quickly as lineages grow, multiple relatives try to collaborate, or members view the tree from different perspectives. Traditional tree views also struggle with touch gestures, clean sibling reordering, and protecting the privacy of living family members.",
    motivation:
      "I wanted to build a real, empty-start collaborative ancestry workspace where any family can sign in securely, map generations organically with smooth interactive controls, reorder siblings directly on the canvas, and automatically see exact relationships relative to themselves without storing brittle labels in the database.",
    objectives: [
      "Render a smooth, horizontal left-to-right mind-map tree with cubic Bézier curves, responsive default zoom, pinch/pan controls, and smart paternal-lineage root selection.",
      "Compute every relationship dynamically from the authenticated user's perspective using a graph-based BFS/LCA engine with no hardcoded labels in MongoDB.",
      "Support vertical drag-and-drop sibling reordering constrained to exact parentIds groups with optimistic UI updates, Socket.IO sync, and automatic rollback on failure.",
      "Deliver passwordless Email + 6-digit OTP and Google OAuth 2.0 authentication with auto-linking via linkedEmail and living-member email privacy.",
      "Provide a clean, Compass-friendly MongoDB schema with Generation Ledger, shared Research Checklist, role management, and JSON backup/restore with ObjectId remapping.",
    ],
    techStack: [
      "React 19",
      "JavaScript",
      "Vite 8",
      "Tailwind CSS v4",
      "Redux Toolkit",
      "Framer Motion",
      "GSAP",
      "Lenis",
      "Node.js",
      "Express 5",
      "MongoDB",
      "Mongoose 8",
      "Socket.IO",
      "Nodemailer",
      "Google OAuth 2.0",
      "Email OTP",
      "JWT Cookies",
      "Helmet",
    ],
    techGroups: [
      {
        label: "Frontend & Motion",
        items: [
          "React 19",
          "JavaScript",
          "Vite 8",
          "Tailwind CSS v4",
          "Redux Toolkit",
          "Framer Motion",
          "GSAP",
          "Lenis",
          "Lucide React",
        ],
      },
      {
        label: "Backend & Real-Time",
        items: [
          "Node.js",
          "Express 5",
          "Socket.IO",
          "REST APIs",
          "Helmet",
          "Express Rate Limit",
        ],
      },
      {
        label: "Auth & Mail",
        items: [
          "Email OTP",
          "Google OAuth 2.0",
          "google-auth-library",
          "Nodemailer SMTP",
          "JWT Cookies",
        ],
      },
      {
        label: "Database & Tools",
        items: [
          "MongoDB",
          "Mongoose 8",
          "MongoDB Compass",
          "JSON Backup / Restore",
        ],
      },
    ],
    features: [
      "Horizontal left-to-right mind-map tree with smooth cubic Bézier curves and individually clickable inline couple units.",
      "Smart root selection highlighting the oldest available paternal-lineage ancestor on Full Tree and anchoring on the paternal grandfather by default (findDefaultRootPersonId).",
      "Responsive default zoom (60% desktop >= 640px, 40% mobile < 640px) with two-finger pinch-to-zoom, single-finger and mouse drag panning, double-tap zoom, and cursor-anchored Ctrl+wheel zoom.",
      "Drag-and-drop sibling reordering via revealable grip-vertical handles constrained to the Y-axis within identical parentIds groups, with Framer Motion spring reflow and live SVG curve tracking.",
      "Persisted sequential integer sort_order via PATCH /api/people/reorder with optimistic UI updates, real-time Socket.IO broadcasts, and automatic rollback plus error toast on failure.",
      "Animated single-instance Framer Motion hover tooltip (AnimatePresence) gliding between nodes while highlighting full ancestor-to-descendant lineages.",
      "Graph-based BFS/LCA relationship engine (getRelationship, getBranch, computeGenerations) dynamically computing ancestors, descendants, siblings, cousins with removals, aunts/uncles, nieces/nephews, spouses, and in-laws.",
      "Real-time multi-user collaboration via Socket.IO for person creates, updates, deletes, reorders, checklists, workspace refreshes, and role changes.",
      "Live search across name, village, birthplace, gotra, and computed relationship labels, plus branch filters in full-tree mode.",
      "Searchable, sortable Generation Ledger filtered by status (All, Verified, Pending) with quick edit, invite, and focus-as-root actions.",
      "Shared Research Checklist for tracking archival leads and open family history questions.",
      "Passwordless 6-digit Email OTP (hashed, rate-limited, 5-attempt cap, 10-minute TTL auto-cleanup) and server-verified Google OAuth 2.0 sign-in.",
      "Automatic admin assignment for the first signed-in user, email invitation auto-linking via linkedEmail, and living-member email privacy masking.",
      "JSON backup and restore preserving sort_order with automatic ObjectId remapping, plus Redux-persisted dark/light theme using circular View Transitions API ripple.",
    ],
    architecture: {
      summary:
        "Full-stack JavaScript architecture separating a Vite 8 + React 19 interactive tree workspace from an Express 5 + Mongoose 8 API and Socket.IO collaboration layer, backed by four Compass-friendly MongoDB collections (users, otps, people, checklists) starting completely empty.",
      frontend: [
        "Feature-sliced React 19 client (auth, tree, people, checklist, admin) built with Vite 8 and Tailwind CSS v4, with zero TypeScript overhead.",
        "Custom tree hooks (useTreeViewport, useSiblingReorder, useTreeFiltering, useTreeAnimations) and layout utilities (treeLayout, layoutGraph, layoutGeometry, rootSelection) orchestrate SVG Bézier curves, viewport locking, and drag-and-drop reordering.",
        "Framer Motion drives spring-reflow sibling displacement and smooth gliding tooltips, while GSAP handles left-to-right entrance choreography and Lenis provides smooth scrolling.",
        "Pure-JavaScript relationship engine (relationships/) runs BFS/LCA traversal client-side with isolated unit tests.",
      ],
      backend: [
        "Express 5 server organized cleanly into config, constants, controllers, middleware, models, routes, services, socket, and utils.",
        "REST endpoints handle auth, people CRUD, batch sibling reordering (PATCH /api/people/reorder), email invitations, checklists, JSON export/import, and admin role management.",
        "Socket.IO layer broadcasts real-time mutations across connected family members for people, reorders, checklists, workspace refreshes, and role updates.",
        "Hardened with Helmet, CORS, Express Rate Limit, input sanitization, and centralized error handling.",
      ],
      auth: [
        "Dual passwordless sign-in via 6-digit Email OTP (Nodemailer SMTP, hashed codes, rate limits, 5-attempt cap, 10-minute MongoDB TTL cleanup) and server-verified Google OAuth 2.0 (google-auth-library).",
        "First registered account automatically receives the admin role; subsequent users default to member.",
        "JWT sessions stored in HTTP-only cookies / Bearer tokens with server-side permission checks for edits, deletes, and sibling reordering.",
        "Auto-links incoming emails to existing person nodes via linkedEmail and masks personal emails of other living members for non-admin/non-owner viewers.",
      ],
      databaseAndIntegrations: [
        "Four auto-created, MongoDB Compass-friendly collections: users, otps (with expireAfterSeconds: 0 TTL index), people (with parentIds, spouseIds, sort_order, linkedEmail, vital dates, village, gotra, notes, sources), and checklists.",
        "Symmetrical parentIds and spouseIds relationship maintenance on person create/update operations.",
        "Nodemailer SMTP sends formatted OTP verification codes and optional family invitation emails, gracefully logging warnings in development if SMTP is unconfigured.",
        "JSON export/import preserves sort_order and remaps ObjectIds cleanly on restore.",
      ],
      dataFlow: [
        "Passwordless Sign-In (Email OTP / Google OAuth 2.0)",
        "Auto-Link by linkedEmail & JWT Cookie Session",
        "Fetch /api/people with Privacy Masking",
        "BFS/LCA Relationship Engine & Mind-Map Layout",
        "Drag Reorder / CRUD Action (Optimistic UI)",
        "Express 5 Validation + MongoDB Persistence",
        "Socket.IO Broadcast (Rollback + Toast on Error)",
      ],
      stateManagement: [
        "Redux Toolkit persists dark/light theme preferences alongside circular View Transitions API ripple toggles.",
        "AuthContext and useWorkspaceData synchronize current user, linked person profile, family graph nodes, and shared checklists.",
        "useRealtimeSync subscribes to Socket.IO events to reconcile live edits, reorders, and role changes without full-page reloads.",
      ],
      performanceAndScalability: [
        "Separates pure graph layout geometry and relationship calculation modules from React rendering so tooltip motion, curve tracking, and lineage highlighting stay responsive.",
        "Canvas-locked zoom guards prevent accidental page-level pinch or trackpad zoom while hiding scrollbars without disabling panning.",
        "Batch PATCH /api/people/reorder updates sibling sort_order atomically within exact parentIds groups while optimistic UI avoids waiting for round-trips.",
        "MongoDB TTL index on otps automatically purges expired 6-digit codes with zero background cron overhead.",
      ],
    },
    strategies: [
      {
        title: "Dynamic Graph Relationship Engine",
        description:
          "Avoids storing fragile, user-specific relationship labels in MongoDB by computing exact ancestors, descendants, cousins with removals, spouses, and in-laws via BFS/LCA traversal from the logged-in user's node.",
      },
      {
        title: "Conflict-Free Canvas Interaction",
        description:
          "Combines revealable drag handles, strict Y-axis sibling constraints, canvas-locked zoom guards, and responsive default zoom (60% desktop / 40% mobile) so reordering, panning, pinching, and node clicks never collide.",
      },
      {
        title: "Optimistic Real-Time Collaboration",
        description:
          "Updates sibling order immediately on drop with spring reflow and real-time SVG curve tracking, persists via PATCH /api/people/reorder, syncs peers over Socket.IO, and rolls back with a toast on failure.",
      },
      {
        title: "Privacy-First Empty-Start Data Model",
        description:
          "Initializes completely empty, Compass-friendly collections without seed scripts, auto-promotes the first user to admin, masks living members' emails for non-owners, and preserves full graph fidelity in JSON backups with ObjectId remapping.",
      },
    ],
    developmentProcess: [
      {
        phase: "01",
        title: "MongoDB Schema & Passwordless Auth",
        description:
          "Designed the users, otps, people, and checklists collections with TTL auto-cleanup, symmetrical graph links, Nodemailer Email OTP, Google OAuth 2.0, JWT cookies, and living-member privacy rules.",
      },
      {
        phase: "02",
        title: "BFS / LCA Relationship Engine",
        description:
          "Built pure JavaScript graph traversal helpers (getRelationship, getBranch, computeGenerations) verified with isolated unit tests via npm test.",
      },
      {
        phase: "03",
        title: "Interactive Mind-Map Canvas & Reordering",
        description:
          "Implemented the horizontal Bézier tree layout, smart paternal root selection, touch pinch/pan guards, animated Framer Motion tooltip, and Y-axis drag-and-drop sibling reordering with sort_order persistence.",
      },
      {
        phase: "04",
        title: "Real-Time Sync, Ledger & Admin Tools",
        description:
          "Connected Socket.IO live broadcasts, the Generation Ledger, shared Research Checklist, invite emails with auto-linking, role management, JSON backup/restore, and View Transitions theming.",
      },
    ],
    challenges: [
      {
        challenge:
          "Preventing drag-and-drop sibling reordering from colliding with canvas panning, zooming, or node click navigation on both mouse and touch screens.",
        solution:
          "Isolated drag initiation behind a revealable grip-vertical handle, locked movement strictly to the Y-axis within identical parentIds sibling groups, and added canvas-locked zoom guards.",
      },
      {
        challenge:
          "Keeping sibling order consistent across multi-user sessions without losing visual smoothness or leaving stale state when an API request fails.",
        solution:
          "Paired optimistic client reordering, Framer Motion spring reflow, and live SVG Bézier updates with PATCH /api/people/reorder persistence, Socket.IO broadcasts, and automatic rollback plus error toast.",
      },
      {
        challenge:
          "Computing accurate, perspective-aware family relationships including cousin removals and in-laws without hardcoding labels in the database.",
        solution:
          "Built a standalone graph-based BFS/LCA relationship engine calculating labels dynamically from the authenticated user's linked node and covered it with isolated unit tests.",
      },
      {
        challenge:
          "Backing up and restoring interconnected family graphs without breaking parentIds or spouseIds references.",
        solution:
          "Implemented JSON export/import preserving sort_order and automatically remapping ObjectIds across restored person nodes and checklists.",
      },
    ],
    contributions: [
      "Designed and built the complete full-stack JavaScript application across client/ (React 19, Vite 8, Tailwind CSS v4) and server/ (Express 5, Mongoose 8, Socket.IO).",
      "Engineered the interactive horizontal mind-map canvas with Bézier edge tracking, smart paternal-lineage root selection, pinch/pan viewport guards, animated tooltips, and drag-and-drop sibling reordering.",
      "Implemented the BFS/LCA relationship engine with isolated unit tests for dynamic perspective-based relationship labeling.",
      "Built passwordless Email + 6-digit OTP (Nodemailer SMTP), Google OAuth 2.0, JWT sessions, living-member privacy masking, role-based access control, email auto-linking, and JSON backup/restore with ObjectId remapping.",
    ],
    futureImprovements: [
      "Add printable poster and PDF exports of the rendered family tree for archiving and family gatherings.",
      "Expand automated test coverage across sibling reorder validation, privacy masking, and JSON ObjectId remapping routes.",
      "Support media attachments (photos and archival documents) linked directly to individual person nodes and sources.",
    ],
    takeaways: [
      "Building Ancestral Records deepened practical expertise in interactive graph visualization, BFS/LCA relationship algorithms, touch-safe viewport and drag-and-drop engineering, real-time Socket.IO synchronization, optimistic UI rollback patterns, and passwordless OTP/OAuth security.",
    ],
  },
  // LENS LM
  {
    id: "lens-lm",
    title: "Lens LM",
    category: "AI Knowledge Engine & RAG Platform",
    categories: ["RAG", "Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/lens.png",
    liveLink: "https://lens-lm.vercel.app/",
    badgeVariant: "blue",
    role: "Full-Stack & AI Developer",
    status: "Completed",
    projectType: "AI / RAG Web Platform",
    shortDescription:
      "An enterprise-grade conversational AI application optimized with Retrieval-Augmented Generation (RAG), advanced vector search indexing, intelligent document parsing, hybrid retrieval pipelines, source citation tracking, and low-latency response streaming.",
    description:
      "Lens LM is a full-stack AI document research and knowledge platform built to address core Large Language Model limitations such as hallucinations, outdated knowledge cutoffs, and lack of access to private documents. By combining Retrieval-Augmented Generation (RAG) with on-server vector embeddings (@xenova/transformers) and hybrid retrieval, Lens LM turns multi-format files—PDFs, DOCX, XLSX, Markdown, plain text, code files, and web URLs—into a queryable knowledge base. It retrieves and re-ranks relevant chunks to ground responses with exact file and page citations, supported by real-time token streaming, persistent chat sessions, passwordless Email OTP authentication, Cloudinary storage, and browser-native voice interaction.",
    problemStatement:
      "Standard Large Language Models cannot reliably answer questions about private, frequently updated, or specialized documents. Without grounded retrieval, models either refuse to answer or hallucinate plausible-sounding but incorrect facts, and paid embedding APIs can quickly make document-heavy research costly.",
    motivation:
      "I wanted to design a practical document research workspace where users can upload diverse files, ask natural-language or voice questions, and verify every answer directly against its original source—while keeping embedding generation efficient and self-contained on the server.",
    objectives: [
      "Ground AI responses in user-uploaded documents with inline file and page citations to reduce hallucinations.",
      "Support multi-format document ingestion across PDFs, Word (DOCX), spreadsheets (XLSX), Markdown, plain text, code files, and web URLs.",
      "Pair semantic vector similarity with lexical matching and re-ranking to retrieve concise, high-signal context.",
      "Deliver low-latency conversational UX via token streaming, persistent session management, and voice input/output.",
      "Protect private documents and user accounts with passwordless Email OTP verification and JWT cookies.",
    ],
    techStack: [
      "React.js",
      "JavaScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB Atlas",
      "RAG",
      "@xenova/transformers",
      "Groq API",
      "OpenAI API",
      "LLM Integrations",
      "Vector Database",
      "Redux Toolkit",
      "Cloudinary",
      "Framer Motion",
      "GSAP",
    ],
    techGroups: [
      {
        label: "Frontend & Motion",
        items: [
          "React.js",
          "JavaScript",
          "Tailwind CSS",
          "Redux Toolkit",
          "Framer Motion",
          "GSAP",
        ],
      },
      {
        label: "Backend & Streaming",
        items: [
          "Node.js",
          "Express.js",
          "Server-Sent Events (SSE)",
          "REST APIs",
        ],
      },
      {
        label: "AI & Retrieval Pipeline",
        items: [
          "RAG",
          "@xenova/transformers",
          "Groq API",
          "OpenAI API",
          "LLM Integrations",
          "Vector Database",
        ],
      },
      {
        label: "Database, Auth & Storage",
        items: ["MongoDB Atlas", "Cloudinary", "Email OTP", "JWT Cookies"],
      },
    ],
    features: [
      "Interactive conversational workspace with markdown rendering and code syntax highlighting.",
      "Advanced RAG engine to eliminate AI hallucinations and ground answers in custom data.",
      "Multi-format document ingestion supporting PDFs, DOCX, XLSX, Markdown, plain text, code files, and web URLs.",
      "Automated recursive text chunking with overlapping boundaries and vector embedding generation via @xenova/transformers.",
      "Low-latency cosine and vector similarity search across indexed document collections.",
      "Hybrid search combining semantic vector lookup with BM25 keyword matching.",
      "Cross-encoder re-ranking to filter and supply only top-quality context to the LLM.",
      "Source attribution system with inline citations referencing exact files, pages, and original text snippets.",
      "Real-time token streaming via Server-Sent Events (SSE) for instant responses.",
      "Dynamic context window optimization to manage token limits and reduce latency.",
      "Passwordless 6-digit Email OTP authentication with timing-safe verification and secure JWT cookies.",
      "Multi-turn conversation state engine with persistent chat session management.",
      "Adjustable retrieval parameters like Top-K thresholds and chunk sizes, plus customizable system prompts.",
      "Browser-native voice recognition and speech synthesis for hands-free interaction.",
      "Cloudinary multi-file storage keeping original user documents organized and secure.",
      "Modern responsive UI with dark/light theme support across desktop, tablet, and mobile.",
    ],
    architecture: {
      summary:
        "Decouples document ingestion, chunking, and local embedding generation from real-time conversational streaming APIs so chat responses remain fast while private files stay scoped per authenticated user.",
      frontend: [
        "React.js workspace built with Tailwind CSS v4, featuring markdown rendering, syntax-highlighted code blocks, and inline citation references.",
        "Redux Toolkit manages chat sessions, active document collections, theme preference, and adjustable retrieval parameters.",
        "Framer Motion and GSAP drive smooth panel transitions and streaming response states.",
        "Browser-native Web Speech APIs enable voice recognition input and speech synthesis playback directly in the client.",
      ],
      backend: [
        "Node.js and Express.js REST APIs orchestrating document uploads, parsing pipelines, chat sessions, and retrieval settings.",
        "Local RAG pipeline using @xenova/transformers to generate vector embeddings on-server and run cosine similarity search without external embedding API costs.",
        "Hybrid retrieval merges dense vector search with BM25 keyword scoring, followed by cross-encoder re-ranking and context window trimming.",
        "Groq API / OpenAI API LLM integrations stream grounded tokens to the client via Server-Sent Events (SSE).",
      ],
      auth: [
        "Passwordless 6-digit Email OTP authentication flow eliminating stored password risks.",
        "Timing-safe OTP comparison during verification to defend against timing side-channel checks.",
        "Secure JWT cookies protect user sessions, uploaded document libraries, and chat history endpoints.",
      ],
      databaseAndIntegrations: [
        "MongoDB Atlas stores user accounts, chat sessions, message histories, document metadata, and retrieval configuration.",
        "Vector database indexing and cosine similarity lookup power semantic retrieval across chunked document collections.",
        "Cloudinary handles multi-file document storage separately from the primary database.",
        "Groq API and OpenAI API provide fast LLM inference grounded in retrieved source chunks.",
      ],
      dataFlow: [
        "Document Upload (PDF / DOCX / XLSX / MD / Code / URL)",
        "Recursive Overlapping Chunking",
        "Local Embedding (@xenova/transformers)",
        "Hybrid Vector + BM25 Retrieval",
        "Cross-Encoder Re-Ranking",
        "Context Assembly & Prompt Grounding",
        "SSE Token Stream + Inline Citations",
      ],
      stateManagement: [
        "Centralized Redux Toolkit slices track active chat sessions, multi-turn message arrays, selected document collections, and theme mode.",
        "Retrieval tuning controls (Top-K thresholds, chunk sizes, system prompts) stay synchronized with outgoing API request payloads.",
        "Incremental SSE stream chunks append cleanly to the active assistant message state without forcing full thread resets.",
      ],
      performanceAndScalability: [
        "Separates heavy document ingestion, parsing, and embedding jobs from low-latency conversational SSE endpoints.",
        "On-server @xenova/transformers embeddings remove third-party embedding API round-trips and per-token billing bottlenecks.",
        "Dynamic context window optimization and cross-encoder pruning keep prompt payloads compact, reducing inference latency and token overhead.",
        "Offloads raw uploaded files to Cloudinary so MongoDB Atlas remains focused on lightweight metadata, indexes, and session histories.",
      ],
    },
    strategies: [
      {
        title: "Problem Statement & Solution",
        description:
          "Standard LLMs often hallucinate and lack private data access. Lens LM solves this via a robust RAG architecture that anchors AI outputs in external, verified source documents.",
      },
      {
        title: "Document Ingestion & Chunking",
        description:
          "Ingests multiple document formats and applies recursive text splitting with overlapping boundaries to preserve narrative context before vector embedding.",
      },
      {
        title: "Vector & Hybrid Search",
        description:
          "Combines dense vector semantic search with sparse BM25 keyword matching to capture both high-level intent and exact terminology.",
      },
      {
        title: "Re-Ranking & Context Synthesis",
        description:
          "Employs a cross-encoder model to score and filter retrieved chunks, ensuring only high-relevance context is passed to the LLM prompt.",
      },
      {
        title: "Real-Time Streaming UX",
        description:
          "Uses Server-Sent Events (SSE) to stream generated tokens to the frontend instantly, paired with a clean, responsive interface state architecture.",
      },
      {
        title: "Scalable Architecture",
        description:
          "Decouples heavy data processing tasks like parsing and embedding generation from real-time chat APIs to maintain high performance under load.",
      },
    ],
    developmentProcess: [
      {
        phase: "01",
        title: "Document Parsing & Chunking",
        description:
          "Built ingestion handlers for PDF, DOCX, XLSX, Markdown, text, code files, and URLs with overlapping recursive chunking to preserve context across boundaries.",
      },
      {
        phase: "02",
        title: "Local Embeddings & Hybrid Retrieval",
        description:
          "Integrated @xenova/transformers for on-server vector embeddings, paired with cosine/vector search, BM25 keyword lookup, and cross-encoder re-ranking.",
      },
      {
        phase: "03",
        title: "Auth, Storage & API Layer",
        description:
          "Implemented Express.js APIs backed by MongoDB Atlas, Cloudinary multi-file storage, passwordless 6-digit Email OTP verification, and secure JWT cookies.",
      },
      {
        phase: "04",
        title: "Streaming Workspace & Voice UX",
        description:
          "Crafted the responsive React interface with SSE token streaming, exact file/page citations, dark/light themes, Redux session state, and native voice interaction.",
      },
    ],
    challenges: [
      {
        challenge:
          "External embedding API costs and latency when indexing multi-format documents with many chunks.",
        solution:
          "Architected a local on-server RAG embedding pipeline using @xenova/transformers with cosine similarity search, eliminating per-token embedding API charges.",
      },
      {
        challenge:
          "Semantic search alone can miss exact terms, identifiers, or code symbols inside uploaded files.",
        solution:
          "Combined dense vector similarity with BM25 keyword matching and cross-encoder re-ranking so both intent-based queries and exact strings surface top chunks.",
      },
      {
        challenge:
          "Long LLM answers feel sluggish when waiting for the full completion before updating the UI.",
        solution:
          "Adopted Server-Sent Events (SSE) to stream tokens incrementally into a markdown-capable chat workspace while tracking conversation memory and citations.",
      },
      {
        challenge:
          "Securing private uploaded documents without adding friction from traditional password flows.",
        solution:
          "Implemented passwordless 6-digit Email OTP authentication using timing-safe verification and secure JWT cookies scoped to every document and chat route.",
      },
    ],
    contributions: [
      "End-to-end architecture and full-stack development across React.js, Node.js, Express.js, and MongoDB Atlas.",
      "Built the local RAG pipeline with @xenova/transformers, multi-format parsing, overlapping chunking, and hybrid retrieval/re-ranking workflow.",
      "Integrated Groq API / OpenAI API streaming with inline file and page source citations.",
      "Implemented passwordless Email OTP authentication with timing-safe checks and JWT cookie sessions.",
      "Designed the responsive workspace UI with Tailwind CSS v4, Redux Toolkit, Framer Motion, GSAP, Cloudinary storage, and voice interaction.",
    ],
    futureImprovements: [
      "Add collaborative shared workspaces so teams can query common document collections with granular permissions.",
      "Introduce automated retrieval evaluation checks to benchmark Top-K and chunk-size presets across document types.",
      "Expand inline citation previews with highlighted source excerpts directly beside the conversation thread.",
    ],
    takeaways: [
      "Building Lens LM significantly enhanced expertise in AI engineering, RAG pipelines, vector databases, and full-stack web development—including local embeddings with @xenova/transformers, document chunking optimization, hybrid search, cross-encoder re-ranking, passwordless OTP auth, and real-time LLM token streaming.",
    ],
  },
  // PALETTE X
  {
    id: "palette-x",
    title: "Palette X",
    category: "Web-Based Digital Painting Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/palettex.png",
    liveLink: "",
    badgeVariant: "yellow",
    role: "Frontend Developer",
    status: "Completed",
    projectType: "Browser Graphics Application",
    shortDescription:
      "A modern web-based paint application inspired by Microsoft Paint that provides intuitive drawing, shape creation, text editing, color customization, image manipulation, and export functionality.",
    description:
      "Palette X is a modern web-based digital painting and image editing application inspired by the simplicity and accessibility of Microsoft Paint. The application provides users with a complete canvas-based workspace for creating and editing digital artwork directly in the browser, including pencils, brushes, erasers, shapes, lines, curves, fill tools, color selection, text insertion, selections, zooming, resizing, rotation, undo/redo, and multi-format export.",
    problemStatement:
      "Quick sketching, diagramming, and basic image edits often force users to install heavyweight desktop software or sign up for cluttered cloud editors when all they need is an immediate, familiar browser canvas.",
    motivation:
      "Inspired by the straightforward workflow of Microsoft Paint, I wanted to engineer a fast, zero-install digital painting studio in React and TypeScript that explores low-level HTML5 Canvas compositing and vector-aware rendering.",
    objectives: [
      "Deliver an instant, familiar MS Paint-inspired drawing workflow directly in the browser.",
      "Support both freehand raster tools and structured geometric/vector shapes alongside editable text.",
      "Maintain clean undo/redo history, layer compositing, and smooth transforms (resize, rotate, flip, zoom).",
      "Export crisp PNG, JPEG, and WebP artwork flattened cleanly onto a solid white background.",
    ],
    techStack: [
      "React.js",
      "TypeScript",
      "HTML5 Canvas",
      "Canvas API",
      "Tailwind CSS",
      "Layer Management",
      "Vector Graphics",
      "Image Processing",
      "Responsive UI",
    ],
    techGroups: [
      {
        label: "Core Frontend",
        items: ["React.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
      },
      {
        label: "Graphics & Rendering",
        items: [
          "HTML5 Canvas",
          "Canvas API",
          "Layer Management",
          "Vector Graphics",
          "Image Processing",
        ],
      },
    ],
    features: [
      "Browser-based digital painting workspace for creating and editing artwork without installing desktop software.",
      "MS Paint-inspired interface designed around a simple and familiar image editing workflow.",
      "Freehand pencil, brush, eraser, and paint bucket fill tools with adjustable sizes.",
      "Color picker, custom color selection, and foreground/background color management.",
      "Line, curve, and geometric shape tools (rectangles, circles, ellipses, polygons) with customizable outlines and fills.",
      "Text insertion tool with font family, size, color, alignment, bold, and italic styling.",
      "Selection, canvas resizing, rotation, horizontal/vertical flipping, and zoom controls.",
      "Undo and redo history for recovering previous canvas states.",
      "Layer-based and vector-aware rendering architecture for managing and compositing canvas content.",
      "PNG, JPEG, and WebP image export flattened onto a solid white background.",
    ],
    architecture: {
      summary:
        "Separates structured document and layer state from the HTML5 Canvas rendering loop so freehand strokes, vector shapes, text elements, and viewport transforms stay responsive and predictable.",
      frontend: [
        "Typed React.js and TypeScript workspace organizing toolbars, color palettes, canvas controls, and export dialogs.",
        "HTML5 Canvas API pipeline compositing raster layers with vector-aware shapes (lines, curves, polygons, ellipses) and text objects.",
        "State history stack enabling reliable undo/redo restoration across drawing operations and transforms.",
        "Pointer, mouse, and touch event normalization paired with adaptive Tailwind CSS controls for desktop and tablet viewports.",
      ],
      dataFlow: [
        "Normalized Pointer / Touch Input",
        "Tool Dispatch (Brush / Shape / Text / Fill)",
        "Document & Layer State Mutation",
        "History Snapshot Push (Undo / Redo)",
        "Canvas Compositing Pass",
        "White-Background Flatten & Export (PNG / JPEG / WebP)",
      ],
      stateManagement: [
        "Strongly typed TypeScript state isolates active tool configuration, foreground/background colors, typography options, and zoom transforms from rendering logic.",
        "Dedicated undo/redo history stack captures reversible canvas mutations so prior editing states restore deterministically.",
      ],
      performanceAndScalability: [
        "Decoupling document/layer state from HTML5 Canvas rendering prevents unnecessary React component re-renders during continuous pointer strokes.",
        "Offscreen/dedicated export canvas flattens layered vector and raster artwork cleanly on demand without mutating the live workspace buffer.",
        "Modular tool and shape primitives make adding new brushes, geometry tools, or export formats straightforward.",
      ],
    },
    strategies: [
      {
        title: "Canvas-Based Architecture",
        description:
          "Built around the HTML5 Canvas API to separate document state from rendering logic so freehand drawing, shapes, and image manipulation compose efficiently.",
      },
      {
        title: "Layer & Vector Rendering",
        description:
          "Combines dedicated layer compositing with a vector-aware rendering system for structured graphical shapes alongside raster artwork.",
      },
      {
        title: "Image Export Strategy",
        description:
          "Composites all layers and vector elements onto a dedicated export canvas with a solid white background across PNG, JPEG, and WebP outputs.",
      },
      {
        title: "Responsive Canvas Interaction",
        description:
          "Supports mouse, touch, and pointer inputs with adaptive controls across desktop and tablet screens.",
      },
    ],
    developmentProcess: [
      {
        phase: "01",
        title: "Canvas Core & Drawing Primitives",
        description:
          "Built the HTML5 Canvas surface with pencil, brush, eraser, paint bucket fill, and foreground/background color controls.",
      },
      {
        phase: "02",
        title: "Shapes, Text & Vector Awareness",
        description:
          "Added lines, curves, rectangles, circles, ellipses, polygons, and styled text insertion on top of a vector-aware layer model.",
      },
      {
        phase: "03",
        title: "Transforms & Undo/Redo History",
        description:
          "Implemented selections, canvas resizing, rotation, horizontal/vertical flipping, zoom controls, and reversible state history.",
      },
      {
        phase: "04",
        title: "Multi-Format Export & Responsiveness",
        description:
          "Engineered the flattened white-background export pipeline for PNG, JPEG, and WebP, and tuned pointer/touch controls across viewports.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping freehand raster strokes, geometric shapes, and editable text cleanly composable without flattening everything prematurely.",
        solution:
          "Separated document/layer state from the rendering pass so vector-aware shapes and raster layers composite reliably during live editing.",
      },
      {
        challenge:
          "Transparent canvas regions rendering with dark or unintended backgrounds when exporting to formats like JPEG.",
        solution:
          "Composited all visible layers and vector elements onto a dedicated export canvas initialized with a solid white background before encoding to PNG, JPEG, or WebP.",
      },
      {
        challenge:
          "Maintaining consistent drawing coordinates across zoom levels and different input devices (mouse vs. touch/pointer).",
        solution:
          "Normalized pointer events against canvas scale/zoom transforms and adapted toolbar spacing for both desktop and tablet screens.",
      },
    ],
    contributions: [
      "Designed and built the entire client-side digital painting application using React.js, TypeScript, and Tailwind CSS.",
      "Implemented all core drawing tools, shape primitives, color management, text styling, and canvas transformation controls.",
      "Engineered the layer compositing model, undo/redo history workflow, and multi-format PNG/JPEG/WebP export pipeline.",
    ],
    futureImprovements: [
      "Add keyboard shortcuts for common tool switching, zoom steps, and clipboard actions.",
      "Introduce preset canvas templates and aspect ratios for quick social graphics or wireframes.",
      "Support saving and reopening editable project files locally in the browser.",
    ],
    takeaways: [
      "Building Palette X strengthened practical mastery of browser-based graphics programming, HTML5 Canvas compositing, vector rendering, undo/redo state management, and image export pipelines.",
    ],
  },
  // NEUROCARE
  {
    id: "neurocare",
    title: "NeuroCare",
    category: "AI-Powered Healthcare Platform",
    categories: ["Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/neurocare.png",
    liveLink: "",
    badgeVariant: "green",
    role: "Full-Stack Developer",
    status: "Completed",
    projectType: "Full-Stack MERN & AI Platform",
    shortDescription:
      "An AI-powered healthcare platform that connects patients with suitable doctors through intelligent symptom analysis, specialization-based recommendations, location-aware discovery, and streamlined appointment management.",
    description:
      "NeuroCare is a full-stack MERN healthcare platform designed to simplify how patients discover doctors, manage medical information, and schedule healthcare appointments. It combines AI-assisted symptom analysis with structured doctor data, supports Email OTP and Google OAuth authentication, family member profiles, medical report uploads via Cloudinary, appointment scheduling with admin approval, digital prescriptions, and downloadable A4 prescription PDFs.",
    problemStatement:
      "Patients often struggle to know which medical specialist fits their symptoms, keep family medical records organized, and track appointment confirmations or prescriptions across disconnected tools.",
    motivation:
      "I wanted to build an end-to-end healthcare workflow that pairs AI-assisted triage with real platform doctor records—enforcing proper role separation between patients, doctors, and administrators throughout booking and prescription delivery.",
    objectives: [
      "Help patients describe symptoms and receive specialist recommendations grounded in verified platform doctors.",
      "Separate Patient, Doctor, and Administrator workflows behind strict role-based portals and API checks.",
      "Streamline multi-member family profiles, medical report uploads, and admin-reviewed appointment approvals.",
      "Generate structured digital prescriptions with downloadable A4 PDF exports.",
    ],
    techStack: [
      "React.js",
      "TypeScript",
      "Redux Toolkit",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JWT Authentication",
      "Google OAuth",
      "Email OTP",
      "Cloudinary",
      "React PDF",
      "GSAP",
      "Groq API",
    ],
    techGroups: [
      {
        label: "Frontend & UI",
        items: [
          "React.js",
          "TypeScript",
          "Redux Toolkit",
          "Tailwind CSS",
          "GSAP",
          "React PDF",
        ],
      },
      {
        label: "Backend & AI",
        items: ["Node.js", "Express.js", "Groq API", "REST APIs"],
      },
      {
        label: "Auth & Security",
        items: ["JWT Authentication", "Google OAuth", "Email OTP"],
      },
      {
        label: "Database & Storage",
        items: ["MongoDB", "Cloudinary"],
      },
    ],
    features: [
      "AI-assisted symptom analysis that interprets health concerns and suggests relevant medical specialists.",
      "Intelligent doctor recommendations based on illness, specialization, and patient location.",
      "Separate role-based portals for Patients, Doctors, and Administrators.",
      "Secure authentication using Email OTP and Google OAuth with JWT session management.",
      "Family member profile management with shared appointment visibility.",
      "Medical profile & report document uploads using Cloudinary storage.",
      "Controlled appointment workflow with administrative review and confirmation.",
      "Digital prescription generation and A4 PDF export using React PDF.",
      "Persistent multi-session AI healthcare assistant conversations.",
    ],
    architecture: {
      summary:
        "Modular full-stack MERN architecture separating Express.js routes, controllers, models, and services behind role-based JWT middleware, paired with a typed React + Redux Toolkit frontend and cloud asset storage.",
      frontend: [
        "React.js and TypeScript SPA with dedicated dashboard views for Patients, Doctors, and Administrators.",
        "Redux Toolkit coordinates authentication state, family profiles, appointment lifecycles, and persistent AI chat sessions.",
        "Tailwind CSS styling with GSAP transitions and client-side A4 digital prescription PDF generation via React PDF.",
      ],
      backend: [
        "Node.js and Express.js API organized into modular routes, controllers, models, and service layers.",
        "Groq API processes patient-described symptoms and maps specialist suggestions directly against verified platform doctor records.",
        "Controlled appointment lifecycle separating patient booking requests from administrator approval before reaching doctor schedules.",
      ],
      auth: [
        "Dual login options via Email OTP verification and Google OAuth.",
        "JWT session management protecting authenticated routes across the platform.",
        "Role-based access control (RBAC) enforcing distinct boundaries between Patient, Doctor, and Admin endpoints and portals.",
      ],
      databaseAndIntegrations: [
        "MongoDB stores user accounts, role profiles, family members, doctor specializations, appointments, digital prescriptions, and persistent AI conversations.",
        "Cloudinary stores uploaded medical reports and profile documents off the primary database.",
        "Groq API powers AI-assisted symptom analysis and conversational assistant responses.",
      ],
      dataFlow: [
        "Symptom Input & Auth Token (OTP / Google OAuth)",
        "Express RBAC Middleware Verification",
        "Groq API Triage & Doctor Record Match",
        "Patient Booking Request (Pending State)",
        "Admin Review & Schedule Confirmation",
        "Doctor Prescription → A4 React PDF Export",
      ],
      stateManagement: [
        "Redux Toolkit coordinates authenticated user identity, active role context, family member profiles, appointment statuses, and persistent AI assistant threads.",
        "Role-scoped UI routing separates Patient, Doctor, and Administrator views to prevent stale cross-role state leakage.",
      ],
      performanceAndScalability: [
        "Modular Express.js routes, controllers, models, and services keep business logic maintainable as new healthcare workflows are added.",
        "Binary medical reports and profile uploads are stored in Cloudinary while MongoDB retains lightweight structured document references.",
        "Client-side A4 prescription rendering via React PDF avoids heavy server-side headless PDF generation load.",
      ],
    },
    strategies: [
      {
        title: "AI Recommendation Approach",
        description:
          "Processes patient-described symptoms and grounds specialist recommendations in verified platform doctor data rather than unverified hallucinations.",
      },
      {
        title: "Controlled Appointment Workflow",
        description:
          "Separates patient appointment requests from administrator approval so only confirmed bookings reach doctor schedules.",
      },
      {
        title: "Role-Based Architecture",
        description:
          "Enforces strict JWT and role-based access control across Patient, Doctor, and Admin APIs and portals.",
      },
      {
        title: "Scalable Backend Architecture",
        description:
          "Modular Express.js routes, controllers, models, and services backed by MongoDB and Cloudinary document storage.",
      },
    ],
    developmentProcess: [
      {
        phase: "01",
        title: "Role Model & Data Schema",
        description:
          "Modeled MongoDB collections for Patients, Doctors, Admins, family member profiles, appointments, prescriptions, and AI chat threads.",
      },
      {
        phase: "02",
        title: "Authentication & RBAC APIs",
        description:
          "Built Email OTP, Google OAuth, and JWT middleware enforcing access control across separate portal endpoints.",
      },
      {
        phase: "03",
        title: "AI Triage & Cloud Document Flows",
        description:
          "Integrated Groq API for symptom-to-specialist guidance grounded in doctor records and Cloudinary for medical report uploads.",
      },
      {
        phase: "04",
        title: "Portals, Booking Workflow & PDFs",
        description:
          "Developed the three role-specific React/TypeScript portals, admin-approved appointment lifecycle, and A4 prescription export using React PDF.",
      },
    ],
    challenges: [
      {
        challenge:
          "Preventing AI symptom analysis from recommending nonexistent doctors or generic ungrounded listings.",
        solution:
          "Constrained recommendations to query and match against verified specialization and location records stored in the platform database.",
      },
      {
        challenge:
          "Coordinating three distinct user roles (Patient, Doctor, Admin) without leaking privileges or cluttering schedules with unverified requests.",
        solution:
          "Separated portals and Express middleware via strict JWT role checks and inserted an administrator approval step before confirmed bookings enter doctor schedules.",
      },
      {
        challenge:
          "Delivering printable, standardized medical prescriptions alongside uploaded patient reports.",
        solution:
          "Paired Cloudinary for off-database report storage with React PDF to generate downloadable A4-formatted digital prescriptions directly from structured records.",
      },
    ],
    contributions: [
      "Architected and developed the full-stack MERN platform covering frontend portals, Express.js APIs, and MongoDB schemas.",
      "Implemented Email OTP, Google OAuth, JWT session flows, and role-based access control across Patient, Doctor, and Admin workflows.",
      "Integrated Groq API symptom analysis, Cloudinary medical report storage, family profile management, and React PDF prescription exports.",
    ],
    futureImprovements: [
      "Add real-time status notifications when administrators approve or reschedule appointment requests.",
      "Expand doctor search filters with consultation availability calendars and clinic directions.",
      "Introduce structured analytics summaries inside the Admin portal for tracking appointment flow.",
    ],
    takeaways: [
      "Architected an end-to-end full-stack solution integrating AI healthcare workflows, multi-layered OTP & OAuth authentication, role-based access control, Redux Toolkit state, and dynamic PDF generation.",
    ],
  },
  // BHARAT BHRAMAN
  {
    id: "bharat-vraman",
    title: "Bharat Vraman",
    category: "Frontend Web Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/bharat.png",
    liveLink: "",
    badgeVariant: "yellow",
    role: "Frontend Developer",
    status: "Completed",
    projectType: "Cultural Discovery Web App",
    shortDescription:
      "A beautifully designed temple exploration platform showcasing famous Indian temples with detailed information and smooth UI experience.",
    description:
      "Bharat Vraman (Temple Explorer) is a React web application that allows users to explore famous temples across India in a structured grid layout with slug-based dynamic detail pages showing deity, history, location, timings, and cultural significance.",
    problemStatement:
      "Cultural and heritage information about Indian temples is often scattered across outdated pages with dense formatting and poor mobile usability.",
    motivation:
      "I wanted to build a clean, respectful digital showcase that makes discovering India's temples intuitive and visually engaging across both desktop and mobile devices.",
    objectives: [
      "Present famous Indian temples in a scannable, image-led responsive grid showing name, state, and visual preview.",
      "Provide clean slug-based dynamic detail routes for every temple entry.",
      "Organize key visitor details—deity, history, timings, location, and cultural significance—in a consistent layout.",
    ],
    techStack: [
      "React.js",
      "React Router",
      "JavaScript (ES6+)",
      "Tailwind CSS",
      "Responsive Design",
    ],
    techGroups: [
      {
        label: "Frontend & Routing",
        items: ["React.js", "React Router", "JavaScript (ES6+)"],
      },
      {
        label: "Styling & Layout",
        items: ["Tailwind CSS", "Responsive Design"],
      },
    ],
    features: [
      "Dynamic temple listing in a responsive grid layout with image, name, and state.",
      "Slug-based routing for individual temple detail pages.",
      "Detailed temple information including deity, history, timings, and location.",
      "Reusable component structure with smooth animations and efficient rendering.",
    ],
    architecture: {
      summary:
        "Component-driven single-page React application driven by structured temple data and dynamic slug-based React Router views.",
      frontend: [
        "React.js components separating the responsive listing grid, temple cards, and individual detail views.",
        "React Router slug-based dynamic routes mapping each temple to a readable, dedicated detail URL.",
        "Tailwind CSS responsive layout utilities ensuring consistent typography and imagery across screen sizes.",
      ],
      dataFlow: [
        "Structured Temple Catalog",
        "Responsive Listing Grid Render",
        "Slug Route Selection (React Router)",
        "Dynamic Detail Lookup & Render",
      ],
      stateManagement: [
        "Route parameters serve as the single source of truth for resolving active temple detail pages without redundant global state overhead.",
      ],
      performanceAndScalability: [
        "Lightweight client bundle with reusable card and detail templates enables fast navigation and effortless catalog expansion by appending structured entries.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Content Structuring",
        description:
          "Structured temple entries with consistent fields for slug, image, name, state, deity, history, timings, and location.",
      },
      {
        phase: "02",
        title: "Dynamic Routing & Grid",
        description:
          "Implemented the responsive temple showcase grid and connected each card to a slug-based React Router detail view.",
      },
      {
        phase: "03",
        title: "UI Polish & Responsiveness",
        description:
          "Refined card spacing, smooth UI transitions, and responsive layouts for clean browsing on mobile, tablet, and desktop.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping individual temple detail pages consistent even when descriptions and historical sections vary in length.",
        solution:
          "Designed a reusable detail template powered by structured data objects so every slug route renders uniformly with clean visual hierarchy.",
      },
      {
        challenge:
          "Ensuring image-heavy temple cards remain readable and aligned across narrow mobile screens and wide desktops.",
        solution:
          "Used Tailwind CSS responsive grid columns with controlled aspect handling so cards maintain balanced spacing across breakpoints.",
      },
    ],
    contributions: [
      "Built the React.js application structure, reusable card and detail components, and Tailwind CSS styling.",
      "Configured slug-based dynamic routing with React Router and structured the temple metadata catalog.",
    ],
    futureImprovements: [
      "Add state and region filtering plus keyword search to narrow down large temple collections quickly.",
      "Include bookmarking so visitors can save temples they plan to visit.",
    ],
    takeaways: [
      "Reinforced clean component composition, dynamic slug-based routing with React Router, and responsive grid design with Tailwind CSS.",
    ],
  },
  // WHATSAPP CLONE
  {
    id: "whatsapp-clone",
    title: "WhatsApp Clone",
    category: "Full Stack Application",
    categories: ["Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/wtsp.png",
    liveLink: "",
    badgeVariant: "green",
    role: "Full-Stack Developer",
    status: "Completed",
    projectType: "Real-Time Messaging Platform",
    shortDescription:
      "A real-time MERN WhatsApp clone with authentication, contact management, and integrated META AI chatbot.",
    description:
      "FullStack WhatsApp Clone is a real-time messaging application built with MongoDB, Express.js, React, Node.js, and Socket.io. It supports one-to-one chat, contact management, profile customization, JWT authentication, and an integrated META AI chatbot inside the messaging workspace.",
    problemStatement:
      "Standard HTTP request/response patterns introduce lag and awkward polling in chat applications, while switching between messaging apps and separate AI tools disrupts conversation flow.",
    motivation:
      "I built this full-stack messaging workspace to practice low-latency bidirectional communication with Socket.io, persistent MongoDB message storage, protected JWT routes, and embedded AI assistant interactions inside a familiar chat UI.",
    objectives: [
      "Deliver instant one-to-one messaging powered by persistent Socket.io connections.",
      "Provide JWT-authenticated accounts, protected routes, and contact add/view management.",
      "Support profile customization with image uploads and persistent conversation histories.",
      "Embed a working META AI chatbot directly inside the chat workspace alongside regular contacts.",
    ],
    techStack: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "Socket.io",
      "JWT Authentication",
      "Redux Toolkit",
      "REST APIs",
    ],
    techGroups: [
      {
        label: "Frontend & State",
        items: ["React.js", "Redux Toolkit"],
      },
      {
        label: "Backend & Real-Time",
        items: ["Node.js", "Express.js", "Socket.io", "REST APIs"],
      },
      {
        label: "Database & Auth",
        items: ["MongoDB", "JWT Authentication"],
      },
    ],
    features: [
      "Real-time one-to-one messaging powered by Socket.io.",
      "Secure JWT-based authentication and protected routes.",
      "Contact management system with add/view functionality.",
      "Profile customization with image upload and persistent conversation history.",
      "Integrated working AI chatbot directly inside the chat interface.",
    ],
    architecture: {
      summary:
        "Combines REST APIs for account management, contact lists, and history loading with Socket.io WebSocket events for instant one-to-one message delivery backed by MongoDB.",
      frontend: [
        "React.js chat workspace modeled around a familiar contact sidebar and active conversation pane.",
        "Redux Toolkit synchronizes authenticated user state, selected contacts, live incoming messages, and UI state.",
        "Profile editing interface supporting image uploads and direct switching into the embedded META AI conversation.",
      ],
      backend: [
        "Node.js and Express.js REST APIs handle user registration/login, contacts, profile updates, and message history retrieval.",
        "Socket.io server manages real-time bidirectional events for instant one-to-one message delivery.",
        "Integrated backend handler connects the in-app META AI chatbot inside the same messaging interface.",
      ],
      auth: [
        "JWT-based authentication guarding protected API endpoints and authenticated application routes.",
      ],
      databaseAndIntegrations: [
        "MongoDB persists user profiles, contact relationships, and conversation message histories.",
        "Socket.io provides live event synchronization between connected client sessions.",
      ],
      dataFlow: [
        "JWT Login & Contact Sync (REST API)",
        "Conversation History Fetch (MongoDB)",
        "Bidirectional Socket.io Connection",
        "Live Message Emit / Broadcast / Persist",
        "Embedded META AI Handler inside Active Thread",
      ],
      stateManagement: [
        "Redux Toolkit synchronizes authenticated sessions, contact rosters, selected conversation thread, and incoming Socket.io message events.",
        "Uniform message models allow both human one-to-one threads and META AI chatbot replies to share identical rendering and scrolling logic.",
      ],
      performanceAndScalability: [
        "Offloads instant message fan-out to persistent Socket.io connections, eliminating wasteful HTTP polling intervals.",
        "RESTful history loading retrieves stored threads on demand while MongoDB persists durable message records across reconnects.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Auth & Contact APIs",
        description:
          "Built Express.js routes and MongoDB schemas for JWT-protected authentication, user profiles, and contact add/view workflows.",
      },
      {
        phase: "02",
        title: "Real-Time Socket.io Layer",
        description:
          "Integrated Socket.io on both server and client to deliver instant one-to-one messages and sync active chat threads.",
      },
      {
        phase: "03",
        title: "Redux Workspace & Profile Uploads",
        description:
          "Managed active conversations and contact state with Redux Toolkit and added profile customization with image upload support.",
      },
      {
        phase: "04",
        title: "Embedded META AI Chatbot",
        description:
          "Integrated a working AI chatbot directly inside the chat interface so users can converse with it like any contact.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping real-time Socket.io message updates aligned with persisted MongoDB history when users switch contacts or reload.",
        solution:
          "Paired REST-based history fetches on conversation load with Redux Toolkit state updates triggered by live Socket.io events.",
      },
      {
        challenge:
          "Integrating an AI chatbot into a human-to-human messaging layout without fragmenting the user experience.",
        solution:
          "Treated the META AI chatbot as a first-class thread inside the existing chat interface using consistent message rendering and state handling.",
      },
    ],
    contributions: [
      "Built the full-stack MERN application including Express.js REST APIs, MongoDB schemas, and Socket.io real-time messaging.",
      "Implemented JWT authentication, protected route guards, contact management, and profile image upload flows.",
      "Integrated Redux Toolkit state management and the embedded META AI chatbot inside the messaging workspace.",
    ],
    futureImprovements: [
      "Add message read receipts, typing indicators, and online presence status via Socket.io events.",
      "Support group chats and media attachments inside conversations.",
    ],
    takeaways: [
      "Deepened hands-on experience combining Socket.io real-time events with RESTful MERN persistence, JWT authentication, Redux Toolkit state, and embedded AI chat UX.",
    ],
  },
  // BOOK MY TICKETS
  {
    id: "book-my-ticket",
    title: "Book My Ticket",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2025,
    thumbnail: "/thumbnails/movie.png",
    liveLink: "",
    badgeVariant: "red",
    role: "Frontend Developer",
    status: "Completed",
    projectType: "Interactive Booking UI",
    shortDescription:
      "A modern movie ticket booking application focused on clean UI, reusable components, and smooth user experience.",
    description:
      "Book My Ticket is a frontend movie ticket booking application built with Vite and React. It models real-world booking flows including browsing movies, viewing show details, selecting interactive seats, and managing bookings with Clerk authentication.",
    problemStatement:
      "Movie ticket booking flows combine dense information—listings, showtimes, seating grids, and account checks—which easily feel cluttered without clear component hierarchy.",
    motivation:
      "I built Book My Ticket to practice modeling realistic multi-step booking flows, interactive seat selection state, and third-party authentication integration using Clerk inside a fast Vite + React setup.",
    objectives: [
      "Present a clean movie catalog with visual previews and structured showtime details.",
      "Provide an intuitive, interactive seat selection layout that updates clearly on user interaction.",
      "Protect booking workflows using Clerk authentication.",
      "Deliver responsive, component-driven screens across mobile, tablet, and desktop viewports.",
    ],
    techStack: [
      "React.js",
      "Vite",
      "Tailwind CSS",
      "Clerk Authentication",
      "Reusable Components",
      "Responsive UI",
    ],
    techGroups: [
      {
        label: "Frontend & Build",
        items: ["React.js", "Vite", "Reusable Components"],
      },
      {
        label: "Styling & Auth",
        items: ["Tailwind CSS", "Responsive UI", "Clerk Authentication"],
      },
    ],
    features: [
      "Movie catalog with detailed showtimes and visuals.",
      "Interactive seat selection layout.",
      "Secure user authentication using Clerk.",
      "Responsive, component-driven design across mobile, tablet, and desktop.",
    ],
    architecture: {
      summary:
        "Fast Vite-bundled React frontend organized around reusable UI components covering movie browsing, showtime details, interactive seat selection state, and Clerk-protected booking views.",
      frontend: [
        "Vite + React.js architecture split into modular catalog, detail, showtime, and seat-map components.",
        "Local interactive React state tracks selected seats and updates booking summaries immediately.",
        "Tailwind CSS builds consistent spacing and responsive layouts from mobile seat grids to desktop screens.",
      ],
      auth: [
        "Clerk Authentication handles sign-in, session management, and user-scoped booking views without custom auth boilerplate.",
      ],
      dataFlow: [
        "Movie Catalog Browse",
        "Showtime & Theatre Detail Selection",
        "Interactive Seat Grid State Update",
        "Clerk Session Verification",
        "Booking Summary Confirmation View",
      ],
      stateManagement: [
        "Component-scoped React state manages seat selection toggles and live booking summary calculations cleanly without unnecessary global store coupling.",
        "Clerk session hooks drive authenticated UI transitions across public browsing and protected booking views.",
      ],
      performanceAndScalability: [
        "Vite-powered bundling and modular, reusable UI components deliver snappy local HMR, compact production output, and clean extensibility toward live backend APIs.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Catalog & Showtime Views",
        description:
          "Structured reusable movie cards and detail views showcasing visuals and available showtimes.",
      },
      {
        phase: "02",
        title: "Interactive Seat Layout",
        description:
          "Built the selectable seat grid allowing users to pick and toggle seats with clear visual state feedback.",
      },
      {
        phase: "03",
        title: "Clerk Auth & Responsive Polish",
        description:
          "Integrated Clerk authentication for user sessions and refined the layout across mobile, tablet, and desktop breakpoints.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping multi-row seat grids usable and easy to tap on smaller mobile screens without horizontal mess.",
        solution:
          "Built responsive Tailwind CSS spacing and clear visual seat state indicators so selections stay legible across device widths.",
      },
      {
        challenge:
          "Separating public movie browsing from authenticated booking actions cleanly.",
        solution:
          "Integrated Clerk Authentication so users can browse listings freely and sign in smoothly when managing bookings.",
      },
    ],
    contributions: [
      "Designed and implemented the entire Vite + React frontend, reusable component hierarchy, and Tailwind CSS styling.",
      "Built the interactive seat selection flow and integrated Clerk authentication.",
    ],
    futureImprovements: [
      "Connect a backend database for persistent bookings and live seat availability locking.",
      "Add genre, language, and date filters to the movie catalog.",
    ],
    takeaways: [
      "Gained practical experience building interactive selection UIs, reusable React component architecture with Vite, and fast drop-in authentication using Clerk.",
    ],
  },
  // KEEPNOTES
  {
    id: "keep-notes",
    title: "Keep Notes",
    category: "Full Stack Application",
    categories: ["Full Stack"],
    year: 2025,
    thumbnail: "/thumbnails/keepnotes.png",
    liveLink: "",
    badgeVariant: "yellow",
    role: "Full-Stack Developer",
    status: "Completed",
    projectType: "Productivity MERN App",
    shortDescription:
      "A secure MERN notes application with rich text editing and document export features.",
    description:
      "Keep Notes is a full-stack MERN productivity app enabling authenticated users to create, edit, organize, and export rich-text notes as PDF documents with clean API integration.",
    problemStatement:
      "Everyday note-taking apps often lock formatted notes inside a single interface without providing a straightforward way to export clean, shareable PDF documents.",
    motivation:
      "I built Keep Notes to create a focused MERN productivity tool where authenticated users can write rich-text notes safely, persist them via REST APIs in MongoDB, and export any note directly as a PDF.",
    objectives: [
      "Provide private, JWT-authenticated access so each user manages only their own notes.",
      "Support full CRUD workflows with rich-text note editing.",
      "Allow direct PDF export of notes for offline reading or sharing.",
      "Connect the React frontend cleanly to RESTful Express APIs backed by MongoDB.",
    ],
    techStack: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "JWT Authentication",
      "REST APIs",
    ],
    techGroups: [
      {
        label: "Frontend",
        items: ["React.js"],
      },
      {
        label: "Backend & API",
        items: ["Node.js", "Express.js", "REST APIs"],
      },
      {
        label: "Database & Auth",
        items: ["MongoDB", "JWT Authentication"],
      },
    ],
    features: [
      "User authentication and secure access control.",
      "Create, edit, and delete notes with rich text support.",
      "Export notes directly as PDF documents.",
      "RESTful API integration with MongoDB persistence.",
    ],
    architecture: {
      summary:
        "Straightforward MERN stack pairing a React note editor with RESTful Express.js CRUD endpoints, JWT access guards, and MongoDB document persistence.",
      frontend: [
        "React.js interface for browsing, creating, editing, and deleting rich-text notes.",
        "Built-in PDF document export workflow converting formatted notes into downloadable files.",
      ],
      backend: [
        "Node.js and Express.js REST API handling authenticated note CRUD operations.",
      ],
      auth: [
        "JWT authentication protecting user note routes and enforcing per-user access control.",
      ],
      databaseAndIntegrations: [
        "MongoDB stores user accounts and rich-text note documents reliably across sessions.",
      ],
      dataFlow: [
        "JWT Authentication Guard",
        "RESTful CRUD Request (Express.js)",
        "User-Scoped MongoDB Persistence",
        "Rich-Text Editor Hydration",
        "Direct PDF Document Export",
      ],
      stateManagement: [
        "Client state reflects active note editor buffers and server-synchronized note lists updated directly from REST API responses.",
      ],
      performanceAndScalability: [
        "Scoping MongoDB queries to the verified JWT user identity enforces tenant isolation and supports predictable indexed lookups per account.",
        "Clear separation between REST API persistence and client PDF export keeps core CRUD endpoints fast and lightweight.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "REST API & MongoDB Setup",
        description:
          "Designed MongoDB models and Express.js endpoints for user accounts and full note CRUD operations.",
      },
      {
        phase: "02",
        title: "JWT Access Control",
        description:
          "Added JWT-based authentication middleware to isolate each user's notes behind protected routes.",
      },
      {
        phase: "03",
        title: "Rich Text Editor & PDF Export",
        description:
          "Built the React editing experience and wired direct PDF export so notes can be saved and shared easily.",
      },
    ],
    challenges: [
      {
        challenge:
          "Ensuring private notes remain isolated per authenticated user across every create, edit, and delete request.",
        solution:
          "Enforced JWT verification on note endpoints and scoped database queries to the authenticated user identity.",
      },
      {
        challenge:
          "Preserving clean layout structure when turning rich-text notes into downloadable PDF documents.",
        solution:
          "Structured the export flow directly around formatted note content so exported PDFs remain clean and readable.",
      },
    ],
    contributions: [
      "Developed the full MERN stack from Express.js REST APIs and MongoDB models to the React frontend.",
      "Implemented JWT authentication, rich-text CRUD workflows, and PDF export functionality.",
    ],
    futureImprovements: [
      "Add note tagging, folders, and full-text search to organize larger collections.",
      "Support pinned notes and archive states for quick prioritization.",
    ],
    takeaways: [
      "Solidified end-to-end MERN fundamentals including RESTful API design, JWT-protected CRUD workflows, MongoDB persistence, and document export.",
    ],
  },
  // MEDCARE
  {
    id: "medcare",
    title: "MedCare",
    category: "MERN Web Application",
    categories: ["Full Stack"],
    year: 2024,
    thumbnail: "/thumbnails/medcare.png",
    liveLink: "",
    badgeVariant: "blue",
    role: "Full-Stack Developer",
    status: "Completed",
    projectType: "Healthcare Booking MERN App",
    shortDescription:
      "A medical appointment booking system with real-time slot management and email notifications.",
    description:
      "MedCare is a MERN medical appointment booking platform that enables patients to book doctor appointments in real time with dynamic slot availability, role-based access control, and automated email confirmations via Nodemailer.",
    problemStatement:
      "Manual clinic scheduling leads to double-booked time slots and leaves patients unsure whether their appointment requests actually went through.",
    motivation:
      "As an early full-stack MERN project in 2024, I built MedCare to solve real-world slot management, separate doctor and patient permissions, and automate confirmation emails with Nodemailer—experience that later informed the more advanced NeuroCare platform.",
    objectives: [
      "Display live doctor appointment slot availability to prevent conflicting bookings.",
      "Enforce distinct permissions for doctors and patients through role-based authentication.",
      "Send automated booking confirmation emails using Nodemailer.",
      "Deliver a responsive patient booking experience backed by a structured MERN API.",
    ],
    techStack: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "Nodemailer",
      "Role-Based Authentication",
    ],
    techGroups: [
      {
        label: "Frontend",
        items: ["React.js"],
      },
      {
        label: "Backend & Email",
        items: ["Node.js", "Express.js", "Nodemailer"],
      },
      {
        label: "Database & Auth",
        items: ["MongoDB", "Role-Based Authentication"],
      },
    ],
    features: [
      "Real-time appointment slot availability.",
      "Doctor and patient role-based access control.",
      "Automated email notifications for booking confirmations.",
      "Scalable MERN backend and responsive patient interface.",
    ],
    architecture: {
      summary:
        "Classic MERN architecture separating patient and doctor portals behind role-based auth, managing slot availability in MongoDB, and triggering Nodemailer confirmation emails on booking.",
      frontend: [
        "Responsive React.js interface for browsing doctors, viewing live time slots, and managing appointments.",
      ],
      backend: [
        "Node.js and Express.js backend coordinating dynamic slot availability checks and booking workflows.",
        "Nodemailer integration dispatches automated confirmation emails after successful bookings.",
      ],
      auth: [
        "Role-based authentication separating doctor schedule management from patient booking access.",
      ],
      databaseAndIntegrations: [
        "MongoDB persists doctor profiles, patient accounts, time slots, and appointment records.",
        "Nodemailer handles transactional booking confirmation emails.",
      ],
      dataFlow: [
        "Role-Based Auth (Patient / Doctor)",
        "Live Slot Availability Query (MongoDB)",
        "Booking Submission & Slot Validation",
        "Appointment Persistence",
        "Nodemailer Confirmation Dispatch",
      ],
      stateManagement: [
        "UI state mirrors server-validated slot availability so booked intervals reflect consistently across patient booking and doctor management views.",
      ],
      performanceAndScalability: [
        "Structured Express.js routing and MongoDB collections separate scheduling logic from transactional email dispatch via Nodemailer.",
        "Modular MERN layer separation laid the architectural groundwork for the expanded NeuroCare platform.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Doctor & Slot Data Modeling",
        description:
          "Structured MongoDB collections for doctors, patients, available time slots, and appointment records.",
      },
      {
        phase: "02",
        title: "Role-Based Auth & Booking Logic",
        description:
          "Built role-based authentication separating doctor and patient views along with server-side slot availability handling.",
      },
      {
        phase: "03",
        title: "Email Notifications & UI",
        description:
          "Connected Nodemailer for automated booking confirmations and built the responsive React patient interface.",
      },
    ],
    challenges: [
      {
        challenge:
          "Preventing overlapping bookings when multiple patients look at the same doctor's schedule.",
        solution:
          "Handled dynamic slot availability updates on the backend so booked slots reflect accurately across the interface.",
      },
      {
        challenge:
          "Confirming appointments reliably without requiring patients to refresh their dashboard manually.",
        solution:
          "Integrated Nodemailer directly into the booking confirmation flow to deliver automated email notifications immediately.",
      },
    ],
    contributions: [
      "Built the end-to-end MERN booking system, MongoDB schemas, and Express.js API endpoints.",
      "Implemented doctor/patient role-based access control, dynamic slot availability logic, and Nodemailer email notifications.",
    ],
    futureImprovements: [
      "Add SMS or reminder email scheduling ahead of upcoming appointment times.",
      "Include cancellation and rescheduling controls that automatically release freed slots.",
    ],
    takeaways: [
      "Strengthened foundational full-stack MERN skills around slot state modeling, role-based access control, and transactional email automation with Nodemailer.",
    ],
  },
  // LIGHT LOOM
  {
    id: "lightloom",
    title: "LightLoom",
    category: "WebGL Creative Experience",
    categories: ["Frontend"],
    year: 2025,
    thumbnail: "/thumbnails/lightloom.png",
    liveLink: "",
    badgeVariant: "red",
    role: "Creative Frontend Developer",
    status: "Completed",
    projectType: "Interactive WebGL Experience",
    shortDescription:
      "A visually immersive WebGL-based design experience focused on lighting, depth, and interactive motion.",
    description:
      "LightLoom is a creative WebGL-powered experience exploring visual storytelling through real-time lighting, custom GLSL shaders, depth, and GSAP-driven transitions on GPU-accelerated canvases.",
    problemStatement:
      "Standard DOM-based layouts rarely capture atmospheric lighting, spatial depth, and fluid GPU-driven motion when crafting expressive visual storytelling experiences.",
    motivation:
      "I created LightLoom to explore Three.js, WebGL, and custom GLSL shaders inside React—combining shader-driven glow and depth with smooth GSAP camera choreography.",
    objectives: [
      "Build an interactive WebGL scene showcasing real-time lighting effects and spatial depth.",
      "Write custom GLSL shaders to achieve stylized glow and atmospheric visual character.",
      "Choreograph smooth camera movements and transitions using GSAP.",
      "Keep the GPU-accelerated canvas responsive across varying viewport dimensions.",
    ],
    techStack: [
      "WebGL",
      "Three.js",
      "React.js",
      "GLSL Shaders",
      "GSAP Animations",
      "Responsive Canvas Design",
    ],
    techGroups: [
      {
        label: "3D & Shaders",
        items: ["WebGL", "Three.js", "GLSL Shaders"],
      },
      {
        label: "UI & Motion",
        items: ["React.js", "GSAP Animations", "Responsive Canvas Design"],
      },
    ],
    features: [
      "Interactive WebGL scene with real-time lighting effects.",
      "Smooth camera movement and animated transitions.",
      "Custom GLSL shaders for visual depth and glow.",
      "Responsive GPU-accelerated canvas adapting across viewports.",
    ],
    architecture: {
      summary:
        "Integrates a GPU-accelerated Three.js / WebGL rendering pipeline inside React with custom GLSL shaders and GSAP-controlled camera transitions.",
      frontend: [
        "React.js host mounting and managing the lifecycle of the Three.js / WebGL canvas.",
        "Custom GLSL vertex/fragment shaders driving visual depth, falloff, and real-time glow effects.",
        "GSAP animation timelines orchestrating smooth camera motion and scene transitions.",
        "Responsive resize handling adapting aspect ratio and canvas dimensions across screen sizes.",
      ],
      dataFlow: [
        "React Canvas Mount & Resize Listener",
        "Three.js Scene & Camera Initialization",
        "Custom GLSL Shader Uniform Binding",
        "GSAP Timeline Camera Choreography",
        "GPU-Accelerated Frame Render Loop",
      ],
      stateManagement: [
        "Scene lifecycle, shader uniforms, and animation timelines live inside imperative Three.js/GSAP refs rather than triggering React re-renders per frame.",
      ],
      performanceAndScalability: [
        "Custom GLSL shaders deliver stylized glow and depth directly on the GPU without chaining heavy post-processing passes.",
        "Dynamic viewport resize binding recalculates camera aspect ratio and renderer dimensions smoothly across desktop and smaller screens.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Scene & Lighting Setup",
        description:
          "Configured the Three.js WebGL canvas, camera framing, and real-time lighting setup inside React.",
      },
      {
        phase: "02",
        title: "Custom GLSL Shaders",
        description:
          "Authored custom GLSL shader logic to add stylized visual depth and atmospheric glow beyond standard materials.",
      },
      {
        phase: "03",
        title: "GSAP Choreography & Responsive Sizing",
        description:
          "Added smooth GSAP-driven camera transitions and ensured the canvas scales cleanly across desktop and smaller viewports.",
      },
    ],
    challenges: [
      {
        challenge:
          "Balancing visual richness (lighting and glow shaders) with responsive GPU-accelerated rendering in the browser.",
        solution:
          "Kept visual effects lightweight inside custom GLSL shaders rather than layering heavy post-processing passes.",
      },
      {
        challenge:
          "Preventing canvas distortion or clipped framing when users resize across different screen aspect ratios.",
        solution:
          "Bound responsive viewport resize handling to the WebGL renderer and camera so scene framing adapts smoothly.",
      },
    ],
    contributions: [
      "Built the interactive Three.js / WebGL scene, lighting configuration, and React integration.",
      "Wrote custom GLSL shaders for depth and glow and choreographed camera motion with GSAP.",
    ],
    futureImprovements: [
      "Add interactive lighting preset controls so visitors can shift mood and color temperature live.",
      "Pair reduced-motion preferences with gentler fallback camera transitions for accessibility.",
    ],
    takeaways: [
      "Expanded creative engineering skills in WebGL, Three.js scene setup, custom GLSL shaders, and pairing GPU rendering with GSAP motion.",
    ],
  },
  // DAV
  {
    id: "school-website",
    title: "Modern School Website",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/school.png",
    liveLink: "https://davrnp.netlify.app/",
    badgeVariant: "green",
    role: "Frontend Developer",
    status: "Live",
    projectType: "Institutional Web Platform",
    shortDescription:
      "A modern, fully responsive school website with admin-based layout control, dynamic content sections, and smooth animated UI.",
    description:
      "Modern School Website is a responsive React application representing an educational institution online, featuring admin-controlled conditional layouts, custom light/dark theme variables, Framer Motion page transitions, and GSAP scroll animations.",
    problemStatement:
      "Many institutional school websites feel dated, rigid to update visually, inconsistent on mobile devices, and lack cohesive theming or smooth navigation transitions.",
    motivation:
      "I built this live site to give an educational institution a modern, approachable online presence with flexible admin-based conditional layouts, light/dark theming, and crisp motion across every device.",
    objectives: [
      "Deliver a polished, fully responsive institutional website optimized for mobile, tablet, and desktop visitors.",
      "Support admin-based conditional layout rendering for flexible content presentation.",
      "Implement a custom light/dark theme toggle driven by clean CSS variables.",
      "Elevate navigation and scrolling using Framer Motion page transitions and GSAP scroll triggers.",
    ],
    techStack: [
      "React.js",
      "React Router",
      "Framer Motion",
      "GSAP",
      "CSS Variables",
      "Responsive Design",
    ],
    techGroups: [
      {
        label: "Frontend & Routing",
        items: ["React.js", "React Router", "Responsive Design"],
      },
      {
        label: "Styling & Motion",
        items: ["CSS Variables", "Framer Motion", "GSAP"],
      },
    ],
    features: [
      "Admin-based conditional layout rendering.",
      "Custom light/dark theme toggle using CSS variables.",
      "Smooth page transitions using Framer Motion and GSAP scroll triggers.",
      "Fully responsive layout for mobile, tablet, and desktop.",
    ],
    architecture: {
      summary:
        "Component-based React Router site using CSS custom properties for instant theme switching, admin-controlled conditional sections, and coordinated Framer Motion / GSAP animations.",
      frontend: [
        "React.js and React Router multi-section layout with reusable institutional content modules.",
        "Conditional rendering logic supporting admin-based layout control across dynamic sections.",
        "CSS variable token system powering a custom light and dark theme toggle without layout flicker.",
        "Framer Motion handles route/page transitions while GSAP ScrollTrigger drives scroll-linked section reveals.",
      ],
      dataFlow: [
        "Admin Layout Flags & Theme Tokens",
        "CSS Custom Property Root Sync",
        "React Router Section Resolution",
        "Framer Motion Transition + GSAP ScrollTrigger Reveal",
      ],
      stateManagement: [
        "Centralized theme state flips root CSS custom properties cleanly so all sections repaint cohesively between light and dark modes.",
        "Conditional layout state determines which dynamic institutional sections render without duplicating page templates.",
      ],
      performanceAndScalability: [
        "GPU-friendly transform and opacity animations keep Framer Motion route transitions and GSAP scroll reveals fluid across devices.",
        "Reusable section modules and centralized CSS variables simplify future institutional updates and live Netlify deployments.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Design Tokens & Theme System",
        description:
          "Defined light and dark CSS variables up front so typography, surfaces, and borders stay consistent across themes.",
      },
      {
        phase: "02",
        title: "Dynamic Sections & Layout Control",
        description:
          "Built reusable React Router pages with admin-based conditional layout rendering for flexible content sections.",
      },
      {
        phase: "03",
        title: "Motion Choreography & Deployment",
        description:
          "Layered Framer Motion transitions and GSAP scroll triggers, tested responsive breakpoints, and deployed live on Netlify.",
      },
    ],
    challenges: [
      {
        challenge:
          "Coordinating Framer Motion route transitions alongside GSAP ScrollTrigger animations without jarring conflicts.",
        solution:
          "Scoped scroll triggers cleanly to section reveals while letting Framer Motion manage page-level transition timing.",
      },
      {
        challenge:
          "Maintaining contrast and visual polish across both light and dark modes for every institutional section.",
        solution:
          "Centralized surface, text, and border tokens inside CSS variables so switching themes updates the entire site cohesively.",
      },
    ],
    contributions: [
      "Designed and built the complete responsive React frontend, React Router navigation, and CSS variable theming system.",
      "Implemented admin-based conditional layout rendering, Framer Motion transitions, GSAP scroll triggers, and live Netlify deployment.",
    ],
    futureImprovements: [
      "Connect a headless CMS or backend admin dashboard for real-time notice board and event publishing.",
      "Add dedicated accessibility audit refinements for reduced-motion preferences and keyboard navigation.",
    ],
    takeaways: [
      "Practiced building a live institutional site combining CSS variable theming, conditional layout rendering, and coordinated Framer Motion + GSAP choreography.",
    ],
  },
  // RENT EASE
  {
    id: "rentease",
    title: "RentEase",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/rentease.png",
    liveLink: "https://rease.netlify.app/",
    badgeVariant: "blue",
    role: "Frontend Developer",
    status: "Live",
    projectType: "Rental Dashboard Interface",
    shortDescription:
      "A modern React-based bike rental interface that allows users to browse rentals, view rental details, and manage active rentals through a clean dashboard UI.",
    description:
      "RentEase is a React bike rental platform interface allowing users to explore bike categories, inspect detailed bike specifications, and manage active rentals inside a clean, animated dashboard layout.",
    problemStatement:
      "Bike rental interfaces often overwhelm riders with cluttered tables and inconsistent cards, making it harder to compare specifications or keep track of active rentals.",
    motivation:
      "I built RentEase to craft a crisp, approachable rental discovery and dashboard experience with intuitive category filtering, structured specification cards, and smooth GSAP interactions.",
    objectives: [
      "Let users browse bike categories and filter available rentals effortlessly.",
      "Present detailed bike specifications in clean, scannable cards and detail routes.",
      "Provide a dedicated active rentals dashboard layout for clear overview and management.",
      "Maintain smooth GSAP micro-interactions and responsive behavior across all devices.",
    ],
    techStack: [
      "React.js",
      "React Router",
      "Tailwind CSS",
      "CSS Variables",
      "GSAP",
      "Responsive Design",
    ],
    techGroups: [
      {
        label: "Frontend & Routing",
        items: ["React.js", "React Router", "Responsive Design"],
      },
      {
        label: "Styling & Animation",
        items: ["Tailwind CSS", "CSS Variables", "GSAP"],
      },
    ],
    features: [
      "Bike rental browsing interface with category filtering.",
      "Active rentals dashboard layout and detailed bike cards.",
      "Reusable React component structure and GSAP interactions.",
      "Responsive dashboard design across devices.",
    ],
    architecture: {
      summary:
        "Modular React Router SPA styling rental catalog cards, category filters, detail views, and the active rentals dashboard with Tailwind CSS and CSS variables.",
      frontend: [
        "Reusable React.js components for category filters, bike specification cards, and active rental dashboard rows.",
        "React Router connects browsing listings to dedicated bike detail views and the rental management dashboard.",
        "Tailwind CSS paired with CSS custom properties ensures crisp visual consistency across desktop, tablet, and mobile.",
        "GSAP powers subtle hover and transition animations across cards and dashboard views.",
      ],
      dataFlow: [
        "Structured Bike Catalog Data",
        "Category Filter State Update",
        "Dynamic Detail Route (React Router)",
        "Active Rentals Dashboard Sync",
        "GSAP Micro-Interaction Transitions",
      ],
      stateManagement: [
        "Predictable React state manages active category filter selections and rental dashboard presentation across listing and detail routes.",
      ],
      performanceAndScalability: [
        "Component-driven listing, specification, and dashboard architecture keeps bundle size lean and prepares cleanly for future REST API integration.",
        "Lightweight transform/opacity GSAP transitions preserve responsive filtering interactions across mobile and desktop.",
      ],
    },
    developmentProcess: [
      {
        phase: "01",
        title: "Catalog & Category Filtering",
        description:
          "Built structured bike cards and category filtering so users can quickly scan and compare rental options.",
      },
      {
        phase: "02",
        title: "Detail Views & Active Rentals Dashboard",
        description:
          "Created React Router detail routes displaying full bike specifications alongside an active rentals management dashboard.",
      },
      {
        phase: "03",
        title: "GSAP Polish & Netlify Launch",
        description:
          "Refined layout responsiveness with Tailwind CSS and CSS variables, added GSAP interactions, and shipped live on Netlify.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping dense bike specs and active rental details scannable inside a compact mobile dashboard layout.",
        solution:
          "Built reusable responsive cards with clear hierarchy and consistent CSS variable spacing across breakpoints.",
      },
      {
        challenge:
          "Adding motion polish to interactive cards without slowing down browsing or filtering interactions.",
        solution:
          "Used lightweight GSAP animations focused on smooth transform and opacity transitions.",
      },
    ],
    contributions: [
      "Designed and implemented the React.js rental browsing interface, category filtering, detail pages, and active rentals dashboard.",
      "Built the reusable component system with Tailwind CSS, CSS variables, GSAP interactions, and live Netlify deployment.",
    ],
    futureImprovements: [
      "Add rental duration calculators, pickup date pickers, and price breakdowns on bike detail pages.",
      "Integrate a backend API for live inventory availability and user booking persistence.",
    ],
    takeaways: [
      "Refined component-driven dashboard UI design, responsive filtering workflows, and subtle GSAP motion shipped to production on Netlify.",
    ],
  },
];
