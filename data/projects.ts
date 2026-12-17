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

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  categories: ProjectCategory[];
  year: number;
  thumbnail: string;
  liveLink: string;
  badgeVariant: ProjectBadgeVariant;
  shortDescription: string;
  description: string;
  techStack: string[];
  features: string[];
  strategies?: ProjectStrategy[];
  takeaways?: string[];
}

export const projects: ProjectItem[] = [
  {
    id: "lens-lm",
    title: "Lens LM",
    category: "AI Knowledge Engine & RAG Platform",
    categories: ["RAG", "Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/lens.png",
    liveLink: "",
    badgeVariant: "blue",
    shortDescription:
      "An enterprise-grade conversational AI application optimized with Retrieval-Augmented Generation (RAG), advanced vector search indexing, intelligent document parsing, hybrid retrieval pipelines, source citation tracking, and low-latency response streaming.",
    description:
      "Lens LM is an enterprise-ready web AI platform designed to solve Large Language Model limitations like hallucinations, outdated cutoffs, and lack of private knowledge access. By integrating Retrieval-Augmented Generation (RAG) with vector search, Lens LM transforms multi-format documents and URLs into a queryable knowledge base. It performs multi-stage semantic and keyword retrieval to ground AI responses in verified data with transparent inline citations, featuring real-time response streaming, document chunking, conversation memory, and a modern responsive interface.",
    techStack: [
      "React.js",
      "JavaScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "RAG",
      "OpenAI API",
      "LLM Integrations",
      "Vector Database",
    ],
    features: [
      "Interactive conversational workspace with markdown rendering and code syntax highlighting.",
      "Advanced RAG engine to eliminate AI hallucinations and ground answers in custom data.",
      "Document ingestion supporting PDFs, Word, Markdown, plain text, and web URLs.",
      "Automated text chunking and vector embedding generation pipeline.",
      "Low-latency vector similarity search across indexed document collections.",
      "Hybrid search combining semantic vector lookup with BM25 keyword matching.",
      "Cross-encoder re-ranking to filter and supply only top-quality context to the LLM.",
      "Source attribution system with inline citations and original text references.",
      "Real-time token streaming via Server-Sent Events (SSE) for instant responses.",
      "Dynamic context window optimization to manage token limits and reduce latency.",
      "Multi-turn conversation state engine for tracking dialogue history.",
      "Adjustable retrieval parameters like Top-K thresholds and chunk sizes.",
      "Customizable system prompts and persona configurations for tailored tasks.",
      "Modern UI with dark/light theme support, responsive across all devices.",
      "Secure document handling ensuring private user files remain protected.",
    ],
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
    takeaways: [
      "Building Lens LM significantly enhanced expertise in AI engineering, RAG pipelines, vector databases, and full-stack web development—including document chunking optimization, hybrid search, cross-encoder re-ranking, and real-time LLM token streaming.",
    ],
  },
  {
    id: "palette-x",
    title: "Palette X",
    category: "Web-Based Digital Painting Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/palettex.png",
    liveLink: "",
    badgeVariant: "yellow",
    shortDescription:
      "A modern web-based paint application inspired by Microsoft Paint that provides intuitive drawing, shape creation, text editing, color customization, image manipulation, and export functionality.",
    description:
      "Palette X is a modern web-based digital painting and image editing application inspired by the simplicity and accessibility of Microsoft Paint. The application provides users with a complete canvas-based workspace for creating and editing digital artwork directly in the browser, including pencils, brushes, erasers, shapes, lines, curves, fill tools, color selection, text insertion, selections, zooming, resizing, rotation, undo/redo, and multi-format export.",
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
    takeaways: [
      "Building Palette X strengthened practical mastery of browser-based graphics programming, HTML5 Canvas compositing, vector rendering, undo/redo state management, and image export pipelines.",
    ],
  },
  {
    id: "neurocare",
    title: "NeuroCare",
    category: "AI-Powered Healthcare Platform",
    categories: ["Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/neurocare.png",
    liveLink: "",
    badgeVariant: "green",
    shortDescription:
      "An AI-powered healthcare platform that connects patients with suitable doctors through intelligent symptom analysis, specialization-based recommendations, location-aware discovery, and streamlined appointment management.",
    description:
      "NeuroCare is a full-stack MERN healthcare platform designed to simplify how patients discover doctors, manage medical information, and schedule healthcare appointments. It combines AI-assisted symptom analysis with structured doctor data, supports Email OTP and Google OAuth authentication, family member profiles, medical report uploads via Cloudinary, appointment scheduling with admin approval, digital prescriptions, and downloadable A4 prescription PDFs.",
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
    takeaways: [
      "Architected an end-to-end full-stack solution integrating AI healthcare workflows, multi-layered OTP & OAuth authentication, role-based access control, Redux Toolkit state, and dynamic PDF generation.",
    ],
  },
  {
    id: "bharat-vraman",
    title: "Bharat Vraman",
    category: "Frontend Web Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/bharat.png",
    liveLink: "",
    badgeVariant: "yellow",
    shortDescription:
      "A beautifully designed temple exploration platform showcasing famous Indian temples with detailed information and smooth UI experience.",
    description:
      "Bharat Vraman (Temple Explorer) is a React web application that allows users to explore famous temples across India in a structured grid layout with slug-based dynamic detail pages showing deity, history, location, timings, and cultural significance.",
    techStack: [
      "React.js",
      "React Router",
      "JavaScript (ES6+)",
      "Tailwind CSS",
      "Responsive Design",
    ],
    features: [
      "Dynamic temple listing in a responsive grid layout with image, name, and state.",
      "Slug-based routing for individual temple detail pages.",
      "Detailed temple information including deity, history, timings, and location.",
      "Reusable component structure with smooth animations and efficient rendering.",
    ],
  },
  {
    id: "whatsapp-clone",
    title: "WhatsApp Clone",
    category: "Full Stack Application",
    categories: ["Full Stack"],
    year: 2026,
    thumbnail: "/thumbnails/wtsp.png",
    liveLink: "",
    badgeVariant: "green",
    shortDescription:
      "A real-time MERN WhatsApp clone with authentication, contact management, and integrated META AI chatbot.",
    description:
      "FullStack WhatsApp Clone is a real-time messaging application built with MongoDB, Express.js, React, Node.js, and Socket.io. It supports one-to-one chat, contact management, profile customization, JWT authentication, and an integrated META AI chatbot inside the messaging workspace.",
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
    features: [
      "Real-time one-to-one messaging powered by Socket.io.",
      "Secure JWT-based authentication and protected routes.",
      "Contact management system with add/view functionality.",
      "Profile customization with image upload and persistent conversation history.",
      "Integrated working AI chatbot directly inside the chat interface.",
    ],
  },
  {
    id: "book-my-ticket",
    title: "Book My Ticket",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2025,
    thumbnail: "/thumbnails/movie.png",
    liveLink: "",
    badgeVariant: "red",
    shortDescription:
      "A modern movie ticket booking application focused on clean UI, reusable components, and smooth user experience.",
    description:
      "Book My Ticket is a frontend movie ticket booking application built with Vite and React. It models real-world booking flows including browsing movies, viewing show details, selecting interactive seats, and managing bookings with Clerk authentication.",
    techStack: [
      "React.js",
      "Vite",
      "Tailwind CSS",
      "Clerk Authentication",
      "Reusable Components",
      "Responsive UI",
    ],
    features: [
      "Movie catalog with detailed showtimes and visuals.",
      "Interactive seat selection layout.",
      "Secure user authentication using Clerk.",
      "Responsive, component-driven design across mobile, tablet, and desktop.",
    ],
  },
  {
    id: "keep-notes",
    title: "Keep Notes",
    category: "Full Stack Application",
    categories: ["Full Stack"],
    year: 2025,
    thumbnail: "/thumbnails/keepnotes.png",
    liveLink: "",
    badgeVariant: "yellow",
    shortDescription:
      "A secure MERN notes application with rich text editing and document export features.",
    description:
      "Keep Notes is a full-stack MERN productivity app enabling authenticated users to create, edit, organize, and export rich-text notes as PDF documents with clean API integration.",
    techStack: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "JWT Authentication",
      "REST APIs",
    ],
    features: [
      "User authentication and secure access control.",
      "Create, edit, and delete notes with rich text support.",
      "Export notes directly as PDF documents.",
      "RESTful API integration with MongoDB persistence.",
    ],
  },
  {
    id: "medcare",
    title: "MedCare",
    category: "MERN Web Application",
    categories: ["Full Stack"],
    year: 2024,
    thumbnail: "/thumbnails/medcare.png",
    liveLink: "",
    badgeVariant: "blue",
    shortDescription:
      "A medical appointment booking system with real-time slot management and email notifications.",
    description:
      "MedCare is a MERN medical appointment booking platform that enables patients to book doctor appointments in real time with dynamic slot availability, role-based access control, and automated email confirmations via Nodemailer.",
    techStack: [
      "MongoDB",
      "Express.js",
      "React.js",
      "Node.js",
      "Nodemailer",
      "Role-Based Authentication",
    ],
    features: [
      "Real-time appointment slot availability.",
      "Doctor and patient role-based access control.",
      "Automated email notifications for booking confirmations.",
      "Scalable MERN backend and responsive patient interface.",
    ],
  },
  {
    id: "lightloom",
    title: "LightLoom",
    category: "WebGL Creative Experience",
    categories: ["Frontend"],
    year: 2025,
    thumbnail: "/thumbnails/lightloom.png",
    liveLink: "",
    badgeVariant: "red",
    shortDescription:
      "A visually immersive WebGL-based design experience focused on lighting, depth, and interactive motion.",
    description:
      "LightLoom is a creative WebGL-powered experience exploring visual storytelling through real-time lighting, custom GLSL shaders, depth, and GSAP-driven transitions on GPU-accelerated canvases.",
    techStack: [
      "WebGL",
      "Three.js",
      "React.js",
      "GLSL Shaders",
      "GSAP Animations",
      "Responsive Canvas Design",
    ],
    features: [
      "Interactive WebGL scene with real-time lighting effects.",
      "Smooth camera movement and animated transitions.",
      "Custom GLSL shaders for visual depth and glow.",
      "Responsive GPU-accelerated canvas adapting across viewports.",
    ],
  },
  {
    id: "school-website",
    title: "Modern School Website",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/school.png",
    liveLink: "https://davrnp.netlify.app/",
    badgeVariant: "green",
    shortDescription:
      "A modern, fully responsive school website with admin-based layout control, dynamic content sections, and smooth animated UI.",
    description:
      "Modern School Website is a responsive React application representing an educational institution online, featuring admin-controlled conditional layouts, custom light/dark theme variables, Framer Motion page transitions, and GSAP scroll animations.",
    techStack: [
      "React.js",
      "React Router",
      "Framer Motion",
      "GSAP",
      "CSS Variables",
      "Responsive Design",
    ],
    features: [
      "Admin-based conditional layout rendering.",
      "Custom light/dark theme toggle using CSS variables.",
      "Smooth page transitions using Framer Motion and GSAP scroll triggers.",
      "Fully responsive layout for mobile, tablet, and desktop.",
    ],
  },
  {
    id: "rentease",
    title: "RentEase",
    category: "Frontend Application",
    categories: ["Frontend"],
    year: 2026,
    thumbnail: "/thumbnails/rentease.png",
    liveLink: "https://rease.netlify.app/",
    badgeVariant: "blue",
    shortDescription:
      "A modern React-based bike rental interface that allows users to browse rentals, view rental details, and manage active rentals through a clean dashboard UI.",
    description:
      "RentEase is a React bike rental platform interface allowing users to explore bike categories, inspect detailed bike specifications, and manage active rentals inside a clean, animated dashboard layout.",
    techStack: [
      "React.js",
      "React Router",
      "Tailwind CSS",
      "CSS Variables",
      "GSAP",
      "Responsive Design",
    ],
    features: [
      "Bike rental browsing interface with category filtering.",
      "Active rentals dashboard layout and detailed bike cards.",
      "Reusable React component structure and GSAP interactions.",
      "Responsive dashboard design across devices.",
    ],
  },
];
