import { Button, Badge, Card, CardHeader, CardTitle, CardDescription } from "@/components/ui";

export default function Home() {
  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 flex flex-col justify-center">
      <div className="space-y-6 text-center sm:text-left">
        <Badge variant="blue" className="text-sm px-3 py-1 rounded-full">
          Welcome to my portfolio
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          Hi, I&apos;m <span className="text-blue-600 dark:text-blue-400">Paul</span>
        </h1>
        <p className="max-w-2xl text-lg sm:text-xl text-neutral-600 dark:text-neutral-400">
          Full-stack developer building modern web experiences with clean code, performant architectures, and intuitive UI design.
        </p>

        <div className="flex flex-wrap gap-4 justify-center sm:justify-start pt-4">
          <Button href="/projects" size="lg">
            View Projects
          </Button>
          <Button href="/contact" variant="outline" size="lg">
            Get in Touch
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
        <Card className="p-4 bg-neutral-50/50 dark:bg-neutral-900/40 border-neutral-100 dark:border-neutral-800/80">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">Frontend</CardTitle>
            <CardDescription>React, Next.js, TypeScript, Tailwind CSS</CardDescription>
          </CardHeader>
        </Card>
        <Card className="p-4 bg-neutral-50/50 dark:bg-neutral-900/40 border-neutral-100 dark:border-neutral-800/80">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">Backend</CardTitle>
            <CardDescription>Node.js, Express, PostgreSQL, REST & GraphQL</CardDescription>
          </CardHeader>
        </Card>
        <Card className="p-4 bg-neutral-50/50 dark:bg-neutral-900/40 border-neutral-100 dark:border-neutral-800/80">
          <CardHeader className="p-0">
            <CardTitle className="text-base mb-1">DevOps & Tools</CardTitle>
            <CardDescription>Git, Docker, CI/CD, Cloud Deployment</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
