export interface BlogItem {
  id: number;
  slug: string;
  title: string;
  img: string;
  videoPreview?: string;
  shortDescription: string;
  category: string;
  tags: string[];
  readTime: string;
  date: string;
  featured: boolean;
}

export const blogs: BlogItem[] = [
  {
    id: 1,
    slug: "mern-architecture",
    title: "Designing Scalable MERN Architecture for Production Apps",
    img: "/blog/ui2.jpg",
    videoPreview: "/blog/short.mp4",
    shortDescription:
      "A deep dive into structuring large-scale MERN stack applications with clean architecture, authentication, performance optimization, and scalable folder patterns.",
    category: "MERN",
    tags: ["MongoDB", "Express.js", "React.js", "Node.js", "Architecture"],
    readTime: "8 min read",
    date: "Feb 2026",
    featured: true,
  },
];
