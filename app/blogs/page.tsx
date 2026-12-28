import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { blogs } from "@/data/blogs";
import {
  SectionHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
  Badge,
} from "@/components/ui";
import BuddySeat from "@/components/buddy/BuddySeat";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Explore technical articles on full-stack architecture, modern web engineering, and lessons from building real-world applications.",
};

export default function BlogsPage() {
  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 pt-24">
      <SectionHeader
        title={
          <>
            Engineering{" "}
            <span className="text-[var(--google-yellow)]">Articles</span>
          </>
        }
        badge="Blog"
        description="Explore practical notes on full-stack architecture, modern React and Next.js patterns, and real-world engineering lessons."
      />

      <div className="mb-8 hidden sm:flex">
        <BuddySeat id="blogs-header" spotSize={74} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {blogs.map((blog) => (
          <Link
            key={blog.id}
            href={`/blog/${blog.slug}`}
            className="block group"
          >
            <Card className="h-full overflow-hidden flex flex-col justify-between transition-colors hover:border-[var(--google-blue)]">
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--bg-main)]">
                  <img
                    src={blog.img}
                    alt={blog.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="blue">{blog.category}</Badge>
                    <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--google-blue)] transition-colors" />
                  </div>
                  <CardTitle className="pt-2 group-hover:text-[var(--google-blue)] transition-colors">
                    {blog.title}
                  </CardTitle>
                  <CardDescription>{blog.shortDescription}</CardDescription>
                </CardHeader>
              </div>

              <CardFooter className="justify-between text-xs text-[var(--text-secondary)] font-mono">
                <span>{blog.date}</span>
                <span>{blog.readTime}</span>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
