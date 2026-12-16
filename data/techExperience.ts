import type { IconType } from "react-icons";
import { FaReact, FaNodeJs, FaPython } from "react-icons/fa";
import {
  SiFramer,
  SiAxios,
  SiTypescript,
  SiExpress,
  SiMongodb,
  SiMui,
  SiBootstrap,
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
  {
    id: 1,
    name: "React.js",
    category: "UI Library",
    icon: FaReact,
    accentColor: "var(--google-blue)",
  },
  {
    id: 2,
    name: "Node.js",
    category: "Runtime",
    icon: FaNodeJs,
    accentColor: "var(--google-green)",
  },
  {
    id: 3,
    name: "Express.js",
    category: "Backend Framework",
    icon: SiExpress,
    accentColor: "var(--text-main)",
  },
  {
    id: 4,
    name: "MongoDB",
    category: "Database",
    icon: SiMongodb,
    accentColor: "var(--google-green)",
  },
  {
    id: 5,
    name: "TypeScript",
    category: "Language",
    icon: SiTypescript,
    accentColor: "var(--google-blue)",
  },
  {
    id: 6,
    name: "Framer Motion",
    category: "Animation",
    icon: SiFramer,
    accentColor: "var(--google-yellow)",
  },
  {
    id: 7,
    name: "Material UI",
    category: "Component System",
    icon: SiMui,
    accentColor: "var(--google-blue)",
  },
  {
    id: 8,
    name: "Bootstrap",
    category: "CSS Framework",
    icon: SiBootstrap,
    accentColor: "var(--google-red)",
  },
  {
    id: 9,
    name: "Python",
    category: "Language",
    icon: FaPython,
    accentColor: "var(--google-yellow)",
  },
  {
    id: 10,
    name: "C Programming",
    category: "Systems Language",
    icon: SiC,
    accentColor: "var(--google-blue)",
  },
  {
    id: 11,
    name: "Axios",
    category: "HTTP Client",
    icon: SiAxios,
    accentColor: "var(--google-green)",
  },
];
