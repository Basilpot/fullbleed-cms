"use client";
import { StatCard } from "@/components/cards/stat-card";
import { readJson } from "@/lib/read-json";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LucideFileText,
  LucideCheckCircle2,
  LucidePenLine,
  LucideNewspaper,
  LucideLayers,
  LucideImage,
  LucideContact2,
  LucideFolder,
  LucideTag,
  AlertCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Analytics = {
  contentTotal: number;
  contentPublished: number;
  contentDraft: number;
  posts: number;
  services: number;
  media: number;
  authors: number;
  categories: number;
  tags: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Analytics>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const slug = usePathname().split("/")[2];

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/admin/analytics`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await readJson(res);
        setStats(data?.data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        <PageHeader title="Dashboard" description="Overview of your workspace" />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-panel bg-card p-4 space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <PageHeader
        title="Dashboard"
        description="Overview of your workspace"
      />

      {error && (
        <div className="flex items-center gap-2 rounded-md bg-error-container px-4 py-3 text-sm text-on-error-container">
          <AlertCircle className="h-4 w-4" />
          Failed to load analytics: {error}
        </div>
      )}

      <section className="space-y-2">
        <h2 className="px-6 pt-10 pb-3 text-4xl leading-11 font-[475]">Content</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Content"
            description="Posts and pages combined"
            value={stats?.contentTotal}
            icon={LucideFileText}
            tone={0}
          />
          <StatCard
            title="Published"
            description="Live on your site"
            value={stats?.contentPublished}
            icon={LucideCheckCircle2}
            tone={1}
          />
          <StatCard
            title="Drafts"
            description="Not yet published"
            value={stats?.contentDraft}
            icon={LucidePenLine}
            tone={2}
          />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="px-6 pt-10 pb-3 text-4xl leading-11 font-[475]">Posts & pages</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-2">
          <Link href={`/workspace/${slug}/posts`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Posts"
              description="Articles and posts"
              value={stats?.posts}
              icon={LucideNewspaper}
              tone={3}
            />
          </Link>
          <Link href={`/workspace/${slug}/services`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Services"
              description="Static pages like about and contact"
              value={stats?.services}
              icon={LucideLayers}
              tone={0}
            />
          </Link>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="px-6 pt-10 pb-3 text-4xl leading-11 font-[475]">Library</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <Link href={`/workspace/${slug}/media`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Media Files"
              description="Uploaded images and documents"
              value={stats?.media}
              icon={LucideImage}
              tone={1}
            />
          </Link>
          <Link href={`/workspace/${slug}/authors`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Authors"
              description="Content contributors"
              value={stats?.authors}
              icon={LucideContact2}
              tone={2}
            />
          </Link>
          <Link href={`/workspace/${slug}/categories`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Categories"
              description="Group content for navigation"
              value={stats?.categories}
              icon={LucideFolder}
              tone={3}
            />
          </Link>
          <Link href={`/workspace/${slug}/tags`} className="group/stat state-layer relative rounded-panel outline-none focus-visible:outline-[3px] focus-visible:outline-ring">
            <StatCard
              title="Tags"
              description="Label content for filtering"
              value={stats?.tags}
              icon={LucideTag}
              tone={0}
            />
          </Link>
        </div>
      </section>
    </div>
  );
}