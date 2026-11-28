import { Button, Badge, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";

export default function Home() {
  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 flex flex-col justify-center">
      <div className="space-y-6 text-center sm:text-left p-8 sm:p-12 rounded-3xl border border-[var(--border-light)] [background:var(--bg-gradient)] shadow-xs transition-colors">
        <Badge variant="accent" className="text-sm px-3 py-1 rounded-full">
          Welcome to my portfolio
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[var(--text-main)]">
          Hi, I&apos;m <span className="text-[var(--accent-primary)]">Paul</span>
        </h1>
        <p className="max-w-2xl text-lg sm:text-xl text-[var(--text-secondary)]">
          Full-stack developer building modern web experiences with clean code, performant architectures, and intuitive UI design.
        </p>

        <div className="flex flex-wrap gap-4 justify-center sm:justify-start pt-4">
          <Button href="/projects" size="lg" variant="primary">
            View Projects
          </Button>
          <Button href="/contact" variant="outline" size="lg">
            Get in Touch
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 pt-12 border-t border-[var(--border-light)]">
        <Card className="p-4 bg-[var(--bg-secondary)] border-[var(--border-light)]">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">Frontend</CardTitle>
            <CardDescription>React, Next.js, TypeScript, Tailwind CSS</CardDescription>
          </CardHeader>
        </Card>
        <Card className="p-4 bg-[var(--bg-secondary)] border-[var(--border-light)]">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">Backend</CardTitle>
            <CardDescription>Node.js, Express, PostgreSQL, REST & GraphQL</CardDescription>
          </CardHeader>
        </Card>
        <Card className="p-4 bg-[var(--bg-secondary)] border-[var(--border-light)]">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">DevOps & Tools</CardTitle>
            <CardDescription>Git, Docker, CI/CD, Cloud Deployment</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
