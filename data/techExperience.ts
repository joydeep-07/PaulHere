import type { IconType } from "react-icons";

import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaJs,
  FaHtml5,
  FaCss3Alt,
  FaGitAlt,
  FaGithub,
} from "react-icons/fa";

import {
  SiTypescript,
  SiRedux,
  SiReactrouter,
  SiTailwindcss,
  SiMui,
  SiBootstrap,
  SiFramer,
  SiGreensock,
  SiVite,
  SiExpress,
  SiMongodb,
  SiAxios,
  SiSupabase,
  SiCloudinary,
  SiC,
} from "react-icons/si";

export interface TechLibraryItem {
  id: number;
  name: string;
  category: string;
  icon: IconType;
  accentColor: string;
}

export const libraries: TechLibraryItem[] = [
  // FRONTEND DEVELOPMENT
  {
    id: 1,
    name: "HTML5",
    category: "Markup Language",
    icon: FaHtml5,
    accentColor: "var(--google-red)",
  },
  {
    id: 2,
    name: "CSS3",
    category: "Styling Language",
    icon: FaCss3Alt,
    accentColor: "var(--google-blue)",
  },
  {
    id: 3,
    name: "JavaScript",
    category: "Programming Language",
    icon: FaJs,
    accentColor: "var(--google-yellow)",
  },
  {
    id: 4,
    name: "TypeScript",
    category: "Programming Language",
    icon: SiTypescript,
    accentColor: "var(--google-blue)",
  },
  {
    id: 5,
    name: "React.js",
    category: "UI Library",
    icon: FaReact,
    accentColor: "var(--google-blue)",
  },
  {
    id: 7,
    name: "Vite",
    category: "Build Tool",
    icon: SiVite,
    accentColor: "var(--google-yellow)",
  },
  {
    id: 8,
    name: "React Router",
    category: "Routing Library",
    icon: SiReactrouter,
    accentColor: "var(--google-red)",
  },

  // STATE MANAGEMENT
  {
    id: 9,
    name: "Redux Toolkit",
    category: "State Management",
    icon: SiRedux,
    accentColor: "var(--google-purple)",
  },

  // UI & STYLING
  {
    id: 10,
    name: "Tailwind CSS",
    category: "CSS Framework",
    icon: SiTailwindcss,
    accentColor: "var(--google-blue)",
  },
  {
    id: 11,
    name: "Material UI",
    category: "Component Library",
    icon: SiMui,
    accentColor: "var(--google-blue)",
  },
  {
    id: 12,
    name: "Bootstrap",
    category: "CSS Framework",
    icon: SiBootstrap,
    accentColor: "var(--google-purple)",
  },

  // ANIMATION
  {
    id: 13,
    name: "GSAP",
    category: "Animation Library",
    icon: SiGreensock,
    accentColor: "var(--google-green)",
  },
  {
    id: 14,
    name: "Framer Motion",
    category: "Animation Library",
    icon: SiFramer,
    accentColor: "var(--google-yellow)",
  },

  // BACKEND DEVELOPMENT
  {
    id: 15,
    name: "Node.js",
    category: "JavaScript Runtime",
    icon: FaNodeJs,
    accentColor: "var(--google-green)",
  },
  {
    id: 16,
    name: "Express.js",
    category: "Backend Framework",
    icon: SiExpress,
    accentColor: "var(--text-main)",
  },

  // DATABASE
  {
    id: 17,
    name: "MongoDB",
    category: "NoSQL Database",
    icon: SiMongodb,
    accentColor: "var(--google-green)",
  },
  {
    id: 18,
    name: "Supabase",
    category: "Backend Platform",
    icon: SiSupabase,
    accentColor: "var(--google-green)",
  },

  // API & INTEGRATIONS
  {
    id: 19,
    name: "Axios",
    category: "HTTP Client",
    icon: SiAxios,
    accentColor: "var(--google-purple)",
  },
  {
    id: 20,
    name: "REST APIs",
    category: "API Architecture",
    icon: SiAxios,
    accentColor: "var(--google-blue)",
  },
  {
    id: 21,
    name: "Cloudinary",
    category: "Media Management",
    icon: SiCloudinary,
    accentColor: "var(--google-blue)",
  },

  // DEVELOPMENT TOOLS
  {
    id: 22,
    name: "Git",
    category: "Version Control",
    icon: FaGitAlt,
    accentColor: "var(--google-red)",
  },
  {
    id: 23,
    name: "GitHub",
    category: "Code Hosting",
    icon: FaGithub,
    accentColor: "var(--text-main)",
  },

  // PROGRAMMING LANGUAGES
  {
    id: 24,
    name: "Python",
    category: "Programming Language",
    icon: FaPython,
    accentColor: "var(--google-yellow)",
  },
  {
    id: 25,
    name: "C Programming",
    category: "Programming Language",
    icon: SiC,
    accentColor: "var(--google-blue)",
  },
];
