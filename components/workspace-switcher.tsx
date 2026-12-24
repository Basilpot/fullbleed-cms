"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type WorkspaceOption = { slug: string; name: string; role: "owner" | "editor" };

const ROLE_LABEL = { owner: "Owner", editor: "Editor" } as const;
const nameOf = (workspace: WorkspaceOption) => workspace.name.trim() || workspace.slug;
const initialsOf = (workspace: WorkspaceOption) => nameOf(workspace).slice(0, 2).toUpperCase();

// The open workspace, and a menu of every workspace the user belongs to. Switching
// keeps the current section (posts, media, …) but drops anything deeper, since ids
// don't carry across workspaces.
export function WorkspaceSwitcher({
  current,
  workspaces,
}: {
  current: WorkspaceOption;
  workspaces: WorkspaceOption[];
}) {
  const section = usePathname().split("/")[3] || "dashboard";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={`Workspace: ${nameOf(current)}. Switch workspace`}
          title={nameOf(current)}
        >
          {initialsOf(current)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-72" align="end" sideOffset={8}>
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        {workspaces.map((workspace) => {
          const active = workspace.slug === current.slug;
          return (
            <DropdownMenuItem key={workspace.slug} asChild>
              <Link href={`/workspace/${workspace.slug}/${section}`} aria-current={active ? "page" : undefined}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-sm font-medium text-on-primary-container">
                  {initialsOf(workspace)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base">{nameOf(workspace)}</span>
                  <span className="block text-xs text-muted-foreground">{ROLE_LABEL[workspace.role]}</span>
                </span>
                {active && <Check aria-hidden="true" />}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
