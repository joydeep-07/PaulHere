export interface AwardItem {
  id: number;
  title: string;
  institution: string;
  year: string;
  badgeVariant: "green" | "blue" | "yellow" | "red";
}

export const awards: AwardItem[] = [
  {
    id: 1,
    title: "Masters of Computer Application",
    institution: "Amity University",
    year: "2026 – 2028",
    badgeVariant: "green",
  },
  {
    id: 2,
    title: "Fullstack Development (MERN)",
    institution: "Kolkata",
    year: "2024",
    badgeVariant: "blue",
  },
  {
    id: 3,
    title: "Bachelor of Computer Application",
    institution: "Kazi Nazrul University",
    year: "2022 – 2025",
    badgeVariant: "yellow",
  },
  {
    id: 4,
    title: "Higher Secondary",
    institution: "CBSE",
    year: "2022",
    badgeVariant: "red",
  },
  {
    id: 5,
    title: "Matriculation",
    institution: "CBSE",
    year: "2020",
    badgeVariant: "green",
  },
];
