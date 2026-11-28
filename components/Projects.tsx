import { SectionHeader, Card, CardHeader, CardTitle, CardDescription, CardFooter, Badge } from "@/components/ui";

export default function Projects() {
  const projects = [
    {
      title: "Portfolio Platform",
      description: "A fast, modern personal portfolio and blog built with Next.js 16, React 19, Redux Toolkit, and Tailwind CSS.",
      tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      badgeVariant: "green" as const,
    },
    {
      title: "Task Management Suite",
      description: "A collaborative Kanban and sprint management web application with real-time sync.",
      tags: ["React", "Node.js", "PostgreSQL", "WebSockets"],
      badgeVariant: "blue" as const,
    },
    {
      title: "Analytics Dashboard",
      description: "Interactive data visualization dashboard with customizable widgets and exportable reports.",
      tags: ["TypeScript", "Tailwind CSS", "Recharts", "Next.js"],
      badgeVariant: "yellow" as const,
    },
    {
      title: "E-Commerce Storefront",
      description: "High-performance online store with shopping cart, stripe checkout, and inventory tracking.",
      tags: ["Next.js", "Stripe", "Prisma", "Tailwind CSS"],
      badgeVariant: "red" as const,
    },
  ];

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16">
      <SectionHeader
        title="Projects"
        badge="Portfolio"
        description="A selection of projects and applications I have designed and built."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <Card
            key={project.title}
            className="hover:border-[var(--accent-primary)] flex flex-col justify-between transition-colors"
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2 mb-1">
                <CardTitle>{project.title}</CardTitle>
              </div>
              <CardDescription>{project.description}</CardDescription>
            </CardHeader>

            <CardFooter className="flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Badge key={tag} variant={project.badgeVariant}>
                  {tag}
                </Badge>
              ))}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
