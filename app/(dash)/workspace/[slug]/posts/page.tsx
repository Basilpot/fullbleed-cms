"use client";

import { Button } from "@/components/ui/button";
import { readJson } from "@/lib/read-json";
import { DataTable, type TPagination } from "@/components/ui/data-table";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { postsColumns } from "./columns";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type BlogCategory = {
  id: string;
  categoryName: string;
  categoryHandle: string;
};

export default function Posts() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = usePathname().split("/")[2];
  const [posts, setBlogs] = useState<any[]>([]);
  const page = Number(searchParams.get("page") ?? "1");
  const limit = Number(searchParams.get("limit") ?? "10");
  const [pagination, setPagination] = useState<TPagination>();
  const selectedCategory = searchParams.get("category") ?? "all";
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  // "all" | "trash" — in the URL with page/limit so returning from an editor restores it.
  const view: "all" | "trash" = searchParams.get("view") === "trash" ? "trash" : "all";
  // Bumped after a row action (delete/restore) so the list refetches in place.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        let url: string;
        if (view === "trash") {
          params.set("trash", "true");
          url = `/api/blogs?${params.toString()}`;
        } else if (selectedCategory !== "all") {
          url = `/api/blogs/category/${selectedCategory}?${params.toString()}`;
        } else {
          url = `/api/blogs?${params.toString()}`;
        }

        const response = await fetch(url, {
          cache: "no-store",
          credentials: "include",
        });
        const data = await readJson(response);
        setPagination(data?.data?.pagination ?? undefined);
        setBlogs(data?.data?.data ?? []);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
        setBlogs([]);
        setPagination(undefined);
      }
    }
    fetchBlogs();
  }, [view, selectedCategory, page, limit, reloadKey]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch(
          `/api/info-page/categories?limit=100`,
          {
            cache: "no-store",
            credentials: "include",
          },
        );
        const data = await readJson(res);
        setCategories(data?.data?.categories ?? []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    }
    fetchCategories();
  }, []);

  // Trash and category filters are exclusive; switching either keeps limit and
  // goes back to page 1.
  const setFilters = (next: { view?: string; category?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("view");
    params.delete("category");
    if (next.view && next.view !== "all") params.set("view", next.view);
    if (next.category && next.category !== "all") params.set("category", next.category);
    params.set("page", "1");
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleViewChange = (next: "all" | "trash") => setFilters({ view: next });
  const handleCategoryChange = (categorySlug: string) => setFilters({ category: categorySlug });

  return (
    <div>
        <PageHeader title="Posts" description="Articles and stories for your site">
          <Button asChild size="lg">
            <Link href={`/workspace/${slug}/posts/edit`}>
              <Plus /> Create New
            </Link>
          </Button>
        </PageHeader>

      <div className="max-w-full">
        <DataTable
          columns={postsColumns(slug, () => setReloadKey((key) => key + 1))}
          data={posts}
          pagination={pagination}
          searchable={false}
          toolbar={
            <>
          <Select value={selectedCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger size="sm" className="w-42 border-transparent sm:w-52 bg-secondary text-secondary-foreground" aria-label="Category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.categoryHandle}>
                    {cat.categoryName}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
            {(["all", "trash"] as const).map((v) => (
              <Button
                key={v}
                onClick={() => handleViewChange(v)}
                variant={
                  view === v ? "secondary" : "ghost"
                }
                aria-pressed={view === v}
              >
                {v === "all" ? "All" : "Trash"}
              </Button>
            ))}
            </>
          }
        />
      </div>
    </div>
  );
}
