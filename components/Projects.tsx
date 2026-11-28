import { SectionHeader, Card, CardHeader, CardTitle, CardDescription, CardFooter, Badge } from "@/components/ui";

export default function Projects() {
  const projects = [
    {
      title: "Portfolio Platform",
      description: "A fast, modern personal portfolio and blog built with Next.js 16, React 19, and Tailwind CSS.",
      tags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      link: "#",
    },
    {
      title: "Task Management Suite",
      description: "A collaborative Kanban and sprint management web application with real-time sync.",
      tags: ["React", "Node.js", "PostgreSQL", "WebSockets"],
      link: "#",
    },
    {
      title: "Analytics Dashboard",
      description: "Interactive data visualization dashboard with customizable widgets and exportable reports.",
      tags: ["TypeScript", "Tailwind CSS", "Recharts", "Next.js"],
      link: "#",
    },
    {
      title: "E-Commerce Storefront",
      description: "High-performance online store with shopping cart, stripe checkout, and inventory tracking.",
      tags: ["Next.js", "Stripe", "Prisma", "Tailwind CSS"],
      link: "#",
    },
  ];

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16">
      <SectionHeader
        title="Projects"
        description="A selection of projects and applications I have designed and built."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <Card
            key={project.title}
            className="hover:border-neutral-400 dark:hover:border-neutral-700 flex flex-col justify-between"
          >
            <CardHeader>
              <CardTitle>{project.title}</CardTitle>
              <CardDescription>{project.description}</CardDescription>
            </CardHeader>

            <CardFooter className="flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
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
