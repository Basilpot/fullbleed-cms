"use client";
import { ImageIcon } from "lucide-react";

import { ColumnDef } from "@tanstack/react-table";
import { readJson } from "@/lib/read-json";
import {
  Copy,
  Edit,
  LucideExternalLink,
  MoreHorizontal,
  Trash,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getFullImageUrl } from "@/lib/getFullImageUrl";
import { ConfirmDialog } from "@/components/confirm-dialog";

type InfoPageCategory = {
  id: string;
  categoryHandle: string;
  categoryName: string | null;
};

type InfoPage = {
  id: string;
  title: string;
  slug: string | null;
  content: string;
  coverImage: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  published: boolean;
  updatedAt: string;
  createdAt: string;
  infoPageCategory: InfoPageCategory | null;
};

const deleteInfoPage = async (id: string) => {
  const response = await fetch(
    `/api/info-page/${id}`,
    {
      method: "DELETE",
      cache: "no-store",
    },
  );
  const data = await readJson(response);
  if (response.ok) {
    toast.success("Service deleted");
  } else {
    toast.error(
      data?.message ||
        "Something went wrong, please try again after some time!",
    );
  }
  return response.ok;
};

export const infoPagesColumns = (slug: string, onChanged: () => void): ColumnDef<InfoPage>[] => [
  {
    accessorKey: "id",
    header: "SN",
    cell: ({ row }) => {
      return <div className="text-center flex flex-col">{row.index + 1}</div>;
    },
  },
  {
    accessorKey: "coverImage",
    header: "",
    cell: ({ row }) => {
      return row.getValue("coverImage") ? (
        <Image
          height={100}
          width={100}
          className="size-12 min-w-12 rounded-sm object-cover"
          src={getFullImageUrl(row.getValue("coverImage"))}
          alt={row.original.metaTitle ?? row.original.title}
        />
      ) : (
        <div className="flex size-12 items-center justify-center rounded-sm bg-surface-highest text-muted-foreground">
          <ImageIcon className="size-5" aria-label="No image" />
        </div>
      );
    },
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => {
      return (
        <Link
          href={`/workspace/${slug}/services/edit?id=${row.original.id}`}
          className="block max-w-80 truncate font-medium hover:underline"
        >
          {row.original.title}
        </Link>
      );
    },
  },
  {
    accessorKey: "slug",
    header: "Slug/URL",
    cell: ({ row }) => {
      return (
        <span onClick={() => navigator.clipboard.writeText(row.getValue("slug"))}>
          {row.getValue("slug")}
        </span>
      );
    },
  },
  {
    accessorKey: "infoPageCategory",
    header: "Category",
    cell: ({ row }) => {
      const cat = row.original.infoPageCategory;
      return cat ? (
        <Badge variant={"secondary"}>
          {cat.categoryName ?? cat.categoryHandle}
        </Badge>
      ) : (
        <span className="text-muted-foreground text-xs">—</span>
      );
    },
  },
  {
    accessorKey: "published",
    header: "Status",
    cell: ({ row }) => {
      return row.original.published ? (
        <Badge variant={"default"}>Published</Badge>
      ) : (
        <Badge variant={"outline"}>Draft</Badge>
      );
    },
  },
  {
    accessorKey: "updatedAt",
    header: "Last Modified",
    cell: ({ row }) => {
      return (
        <div>
          {new Date(row.getValue("updatedAt")).toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "2-digit",
          })}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <ServiceActions page={row.original} slug={slug} onChanged={onChanged} />,
  },
];


function ServiceActions({ page, slug, onChanged }: { page: InfoPage; slug: string; onChanged: () => void }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() =>
              navigator.clipboard.writeText(
                `${process.env.NEXT_PUBLIC_FRONTEND_BASE_URL}/info/${page.slug}`,
              )
            }
          >
            <Copy /> Copy Page URL
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <Link href={`/workspace/${slug}/services/edit?id=${page.id}`}>
            <DropdownMenuItem>
              <Edit /> Edit
            </DropdownMenuItem>
          </Link>
          <DropdownMenuItem
            className="text-muted-foreground hover:text-muted-foreground!"
            onClick={() => setConfirming(true)}
          >
            <Trash /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete “${page.title}”?`}
        description="This service is removed from your site immediately. This cannot be undone."
        confirmLabel="Delete service"
        pendingLabel="Deleting…"
        onConfirm={async () => {
          if (await deleteInfoPage(page.id)) onChanged();
        }}
      />
    </>
  );
}
