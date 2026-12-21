import { Suspense } from "react";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import ProjectDetailsClient from "@/components/pages/ProjectDetailsClient";

export function generateStaticParams() {
  return projects.map((project) => ({
    id: project.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((item) => item.id === id);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: project.title,
    description: project.shortDescription,
  };
}

function ProjectDetailsFallback() {
  return (
    <div className="flex-1 w-full px-4 sm:px-6 md:px-12 pt-20 sm:pt-24 lg:pt-28 pb-28 md:pb-24 space-y-8 sm:space-y-10 animate-pulse">
      <div className="h-5 w-44 rounded-sm bg-[var(--border-light)]/55" />
      <div className="space-y-4 sm:space-y-5 pt-2 sm:pt-4">
        <div className="h-4 w-52 rounded-sm bg-[var(--border-light)]/55" />
        <div className="h-12 sm:h-14 w-3/4 max-w-2xl rounded-sm bg-[var(--border-light)]/65" />
        <div className="h-16 w-full max-w-4xl rounded-sm bg-[var(--border-light)]/45" />
      </div>
      <div className="h-[210px] sm:h-[340px] md:h-[440px] lg:h-[540px] w-full rounded-sm bg-[var(--border-light)]/55" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8 py-4">
        <div className="h-10 rounded-sm bg-[var(--border-light)]/45" />
        <div className="h-10 rounded-sm bg-[var(--border-light)]/45" />
        <div className="h-10 rounded-sm bg-[var(--border-light)]/45" />
        <div className="h-10 rounded-sm bg-[var(--border-light)]/45" />
      </div>
    </div>
  );
}

async function ProjectDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const currentIndex = projects.findIndex((item) => item.id === id);
  const project = currentIndex >= 0 ? projects[currentIndex] : undefined;

  if (!project) {
    return <ProjectDetailsClient project={undefined} />;
  }

  const totalProjects = projects.length;
  const prevProject =
    projects[(currentIndex - 1 + totalProjects) % totalProjects];
  const nextProject = projects[(currentIndex + 1) % totalProjects];

  const relatedProjects = projects
    .filter((item) => {
      if (item.id === project.id) return false;
      return item.categories.some((cat) => project.categories.includes(cat));
    })
    .slice(0, 3);

  return (
    <ProjectDetailsClient
      key={project.id}
      project={project}
      projectIndex={currentIndex}
      totalProjects={totalProjects}
      prevProject={totalProjects > 1 ? prevProject : undefined}
      nextProject={totalProjects > 1 ? nextProject : undefined}
      relatedProjects={relatedProjects}
    />
  );
}

export default function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailsFallback />}>
      <ProjectDetailsContent params={params} />
    </Suspense>
  );
}
