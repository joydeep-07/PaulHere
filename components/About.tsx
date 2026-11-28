import { SectionHeader, Badge } from "@/components/ui";

export default function About() {
  const skills = [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Node.js",
    "PostgreSQL",
    "REST APIs",
    "Git & GitHub",
    "Docker",
  ];

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16">
      <SectionHeader
        title="About Me"
        description="Passionate software engineer focused on building elegant, performant, and user-centric digital products."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Background
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
            I love transforming complex problems into simple, beautiful, and intuitive solutions.
            With experience across modern web technologies, I specialize in full-stack architecture,
            accessible UI development, and scalable cloud applications.
          </p>
          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
            When I&apos;m not writing code, you can find me exploring open source projects, learning about system design,
            or enjoying a good cup of coffee.
          </p>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Skills & Expertise
          </h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge key={skill} variant="default" className="text-sm px-3 py-1.5 rounded-lg">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
