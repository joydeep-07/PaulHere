"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { projects } from "@/data/projects";
import {
  SectionHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
  Badge,
  Button,
} from "@/components/ui";

export default function Projects() {
  const [showAll, setShowAll] = useState(false);
  const visibleProjects = showAll ? projects : projects.slice(0, 4);

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 pt-24">
      <SectionHeader
        title="Projects"
        badge="Portfolio"
        description="A selection of projects and applications I have designed and built."
      />

      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {visibleProjects.map((project) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <Link href={`/project/${project.id}`} className="block h-full group">
                <Card className="h-full hover:border-[var(--accent-primary)] flex flex-col justify-between transition-colors">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <CardTitle className="group-hover:text-[var(--accent-primary)] transition-colors">
                        {project.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {project.year}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                    <CardDescription className="line-clamp-3">
                      {project.shortDescription}
                    </CardDescription>
                  </CardHeader>

                  <CardFooter className="flex-wrap gap-2">
                    {project.techStack.slice(0, 4).map((tag) => (
                      <Badge key={tag} variant={project.badgeVariant}>
                        {tag}
                      </Badge>
                    ))}
                    {project.techStack.length > 4 && (
                      <Badge variant="outline">
                        +{project.techStack.length - 4}
                      </Badge>
                    )}
                  </CardFooter>
                </Card>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {projects.length > 4 && (
        <div className="mt-10 flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? "Show Less" : `Load More (${projects.length - 4} more)`}
          </Button>
        </div>
      )}
    </div>
  );
}
