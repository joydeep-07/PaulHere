<div align="center">

# Paul Here — Portfolio & AI Assistant

**Personal portfolio of [Joydeep Paul](https://paul-here.vercel.app) — Full Stack & AI Engineer.**

Built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, featuring smooth **GSAP / Lenis** choreography, interactive **Lottie** animations, **Supabase**-powered reviews & contact forms, and an integrated **Portfolio AI** chatbot.

[![Live Demo](https://img.shields.io/badge/Live_Demo-paul--here.vercel.app-0284c7?style=for-the-badge&logo=vercel&logoColor=white)](https://paul-here.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149eca?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Site](https://paul-here.vercel.app) · [Portfolio AI](https://paul-here.vercel.app/chat) · [Projects](https://paul-here.vercel.app/projects) · [Resume](https://paul-here.vercel.app/Resume.pdf) · [Contact](https://paul-here.vercel.app/contact)

</div>

---

## ✨ Highlights

- **Portfolio AI Assistant (`/chat` + floating modal)** — Context-aware assistant with `Auto`, `Fast`, `Deep`, and `Projects` modes, `@` mention filters, markdown rendering, voice input & speech output, saved local chat history, Render backend wakeup probe, and automatic local fallback replies.
- **Project Showcase & Case Studies** — 11 featured and categorized projects (`All Projects`, `Full Stack`, `Frontend`, `RAG`) with dynamic detail pages at `/project/[id]`, interactive galleries, and architecture data-flow cards.
- **Motion & Interaction System** — Smooth scrolling via **Lenis** synchronized with **GSAP ScrollTrigger**, micro-interactions with **Framer Motion** / **Motion**, and **Lottie** animations.
- **Theme System** — Persistent Light / Dark mode powered by **Redux Toolkit**, with View Transitions API cross-fade and zero-flash hydration script.
- **Dynamic Community Features** — **Supabase**-backed reviews (with image cropping via `react-easy-crop`), newsletter subscriptions, and validated contact form with **Sonner** toast feedback.
- **Technical Writing** — Engineering articles hub (`/blogs`) and deep-dive write-ups (`/blog/mern-architecture`).
- **Modern Next.js Architecture** — App Router with Turbopack, Cache Components, Partial Prefetching, static generation (`generateStaticParams`) for project pages, and clean separation of layers.

---

## 🧭 Routes

| Route | Type | Description |
| :--- | :--- | :--- |
| `/` | Static | Hero, About preview, Featured work banners, and Reviews |
| `/about` | Static | About banner, design process, tech stack (with Lottie), milestones & resume |
| `/projects` | Static | Filterable showcase of all 11 projects |
| `/project/[id]` | Static / Partial Prerender | Dynamic project case study pages |
| `/blogs` | Static | Engineering articles index |
| `/blog/mern-architecture` | Static | Featured MERN architecture article |
| `/chat` | Static | Standalone full-viewport Portfolio AI experience |
| `/contact` | Static | Contact form (Supabase) and FAQ accordion |
| `/demo` | Static | Dotted glow background component demo |
| `/api/chat` | Dynamic (`GET`/`POST`) | Backend health/wakeup probe & chat proxy route handler |

---

## 🧱 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Turbopack), React `19.3.0`, TypeScript `5` |
| **Styling & Fonts** | Tailwind CSS `4.3.3`, `next/font` (`Roboto`, `Marcellus`, `Geist Mono`), `Instrument Serif` |
| **Animation & Scroll** | GSAP `3.15.1` (`@gsap/react`, `ScrollTrigger`), Framer Motion `14.14.0`, Motion `14.14.0`, Lenis `1.3.29`, Lottie React `3.1.2` |
| **State & Forms** | Redux Toolkit `2.15.0`, React Redux `9.3.1`, React Hook Form `7.92.0`, Sonner `2.0.8` |
| **Media & Icons** | Lucide React, React Icons, React Easy Crop `6.2.5` |
| **Backend & Data** | Supabase JS `2.119.2`, Next.js Route Handler proxy to Portfolio AI backend |
| **Tooling** | ESLint `9` (`eslint-config-next`), TypeScript strict mode |

---

## 🗂️ Project Structure

```text
paulhere/
├── animations/                    # Statically imported Lottie JSON files
│   └── meta.json                  # Floating AI chatbot trigger animation
├── app/                           # Next.js App Router pages, layouts & API routes
│   ├── about/page.tsx
│   ├── api/chat/route.ts          # Chat proxy & Render backend wakeup endpoint
│   ├── blog/mern-architecture/page.tsx
│   ├── blogs/page.tsx
│   ├── chat/page.tsx
│   ├── contact/page.tsx
│   ├── demo/page.tsx
│   ├── project/[id]/page.tsx
│   ├── projects/page.tsx
│   ├── globals.css                # Tailwind v4 theme tokens & view-transition styles
│   ├── icon.png
│   ├── layout.tsx                 # Root layout, fonts, theme bootstrap & providers
│   └── page.tsx
├── assets/                        # Bundled static assets imported via ES modules
│   └── images/me.jpeg
├── components/
│   ├── banners/                   # Tech-stack banners (AI, Backend, Database, Frontend)
│   ├── chatbot/                   # Portfolio AI modal & full-page UI components
│   ├── layout/                    # Navbar, Footer, LayoutChrome, scroll progress Scale
│   ├── pages/                     # Route-level client views (Home, About, Projects, Contacts, etc.)
│   ├── providers/                 # Lenis smooth-scroll provider
│   └── ui/                        # Reusable UI primitives & ThemeToggle barrel (index.ts)
├── data/                          # Typed static data (projects, awards, blogs, FAQ, chatbot)
├── hooks/                         # Custom React hooks (usePortfolioChat)
├── lib/                           # Shared utilities & clients (chatApi, chatMarkdown, supabaseClient)
├── public/                        # HTTP-served static assets
│   ├── animations/tech.json       # TechExperience Lottie animation
│   ├── blog/                      # Article images & media
│   ├── images/                    # Static photos
│   ├── thumbnails/                # Project card thumbnails
│   ├── Resume.pdf                 # Downloadable resume
│   └── *.ttf                      # Self-hosted font files
├── sections/                      # Domain-grouped page sections
│   ├── about/                     # AboutBanner, AboutMe, DesignProcess, MilestonesAndResume, TechExperience
│   ├── blog/                      # BlogBanner, NewsletterSection
│   ├── contact/                   # ContactFaq
│   ├── featured/                  # Featured, FeaturedDrawer
│   ├── hero/                      # Hero, Me
│   ├── projects/                  # MyWorks, ProjectFilter
│   └── reviews/                   # Reviews, LeaveReview, ReviewSkeleton
└── store/                         # Redux Toolkit store, StoreProvider, themeSlice, typed hooks
```

---

## 🏗️ Chatbot Architecture

```mermaid
flowchart LR
    UI["PortfolioChatbot / ChatPage"] --> Hook["hooks/usePortfolioChat"]
    Hook --> API["lib/chatApi"]
    API --> Route["app/api/chat/route.ts"]
    Route -->|POST /api/chat| Backend["Portfolio AI Backend (Render)"]
    Route -->|GET /| Backend
    Hook -.->|Offline / Timeout Fallback| Local["data/portfolioChatbot"]
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** (or your preferred package manager)

### 1. Clone the Repository

```bash
git clone https://github.com/joydeep-07/PaulHere.git
cd PaulHere
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in your values:

```bash
cp .env.example .env.local
```

```env
# Portfolio AI Backend Base URL (Render)
NEXT_PUBLIC_CHAT_API_URL=https://paulhere-backend.onrender.com

# Optional Supabase credentials (reviews, newsletter, contact form)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

> **Note:** If the external AI backend is unavailable or sleeping, the assistant automatically falls back to local portfolio context responses sourced from `data/portfolioChatbot.ts`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Run the production server locally |
| `npm run lint` | Run ESLint across the codebase |
| `npx tsc --noEmit` | Run strict TypeScript type-checking |

---

## 📦 Featured Projects

Includes case studies for **Lens LM**, **Palette X**, **NeuroCare**, **Bharat Vraman**, **WhatsApp Clone**, **Book My Ticket**, **Keep Notes**, **MedCare**, **LightLoom**, **Modern School Website**, and **RentEase**. Explore all of them at [`/projects`](https://paul-here.vercel.app/projects) or customize entries in [`data/projects.ts`](./data/projects.ts).

---

## ☁️ Deployment

The project is optimized for deployment on **[Vercel](https://vercel.com/)**:

1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Add the environment variables from `.env.example` in your Vercel project settings.
4. Deploy — `next build` handles static generation and route handlers automatically.

---

## 📬 Connect

**Joydeep Paul** — Full Stack & AI Engineer · India (Remote Friendly)

[![Portfolio](https://img.shields.io/badge/Portfolio-paul--here.vercel.app-0284c7?style=flat-square&logo=vercel&logoColor=white)](https://paul-here.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-joydeep--07-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/joydeep-07)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-joydeep--paul-0a66c2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/joydeep-paul-06b37926a)
[![X](https://img.shields.io/badge/X-@Paul____here-000000?style=flat-square&logo=x&logoColor=white)](https://x.com/Paul__here)
[![Instagram](https://img.shields.io/badge/Instagram-@mr.paul__16-e4405f?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/mr.paul_16)
[![Email](https://img.shields.io/badge/Email-joydeeprnp8821@gmail.com-ea4335?style=flat-square&logo=gmail&logoColor=white)](mailto:joydeeprnp8821@gmail.com)

---

<div align="center">

Designed & engineered by **Joydeep Paul**

</div>
