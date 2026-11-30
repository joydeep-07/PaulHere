export interface PortfolioCategory {
  id: "frontend" | "backend" | "ai" | "database";
  title: string;
  count: string;
  location: string;
  description: string;
  image: string;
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
  },
  {
    id: "backend",
    title: "Backend & API Systems",
    count: "18+ projects",
    location: "Node.js, Express & REST APIs",
    description:
      "Scalable server architectures, authentication flows, background workers, and cloud deployment pipelines.",
    image:
      "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcTJwsL0qfHTo1mOu-OD2oOuzW4ukozId1Kl4faiGasH7jFNqMLAprFyz_Gqt_yI2UXZ_w-q4_kvgkH8NT4",
  },
  {
    id: "ai",
    title: "AI & RAG Applications",
    count: "8+ builds",
    location: "RAG Pipelines, LLMs & Voice",
    description:
      "Retrieval-augmented generation assistants, document search workflows, and API-driven AI features.",
    image:
      "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQuuiZrcgNmBwTyDM-FAGUsXAVX2DS-cXlNYzUUIU_AcDIWiXFW-aGq4DRVHsbsjgBhAhhAZb7fGWec8aM",
  },
  {
    id: "database",
    title: "Database Architecture",
    count: "14+ schemas",
    location: "PostgreSQL, MongoDB & Redis",
    description:
      "Relational and document data modeling, indexing strategies, caching layers, and distributed storage.",
    image:
      "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcRlotS0FzO4KMPcL4X3OEkw9VyAfCqSBhIjpCiT0HEKCWxTbT9j8xjZcxEKn678ZHiXMAMwkI1zaEmvofk",
  },
] as const;

export default CATEGORIES;
