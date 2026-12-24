"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

import { AccountMenu } from "@/components/account-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkspaceSwitcher, type WorkspaceOption } from "@/components/workspace-switcher";
import { navFor, type NavSection } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Role = WorkspaceOption["role"];

const NavContext = React.createContext<{ base: string; role: Role }>({ base: "", role: "editor" });

export function useNav() {
  const { base, role } = React.useContext(NavContext);
  return { base, ...navFor(role, usePathname()) };
}

export function NavProvider({ base, role, children }: { base: string; role: Role; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ base, role }), [base, role]);
  return <NavContext value={value}>{children}</NavContext>;
}

function Destination({
  section,
  active,
  href,
  ...props
}: { section: NavSection; active: boolean; href: string } & Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex w-20 flex-col items-center gap-1 py-1 text-xs leading-4 font-medium outline-none",
        active ? "text-secondary-foreground" : "text-muted-foreground",
      )}
      {...props}
    >
      <span
        className={cn(
          "state-layer relative flex h-8 w-14 items-center justify-center rounded-full transition-[background-color,scale] duration-300 ease-spatial group-hover:scale-105 group-focus-visible:outline-[3px] group-focus-visible:outline-ring group-active:scale-95",
          active && "bg-secondary",
        )}
      >
        <section.icon className="size-6" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
      </span>
      {section.title}
    </Link>
  );
}

// Rail on wide screens, with a panel of the section's pages on hover. The panel is a
// shortcut only: keyboard and touch reach the same pages through the tabs on each page.
export function AppNav({
  workspace,
  workspaces,
  user,
}: {
  workspace: WorkspaceOption;
  workspaces: WorkspaceOption[];
  user: { name: string; email: string };
}) {
  const { base, sections, section: current, item: currentItem } = useNav();
  const [openTitle, setOpenTitle] = React.useState<string | null>(null);
  const open = sections.find((section) => section.title === openTitle && section.items.length > 1);
  const close = () => setOpenTitle(null);

  const tools = (
    <>
      <WorkspaceSwitcher current={workspace} workspaces={workspaces} />
      <ThemeToggle />
      <AccountMenu user={user} />
    </>
  );

  return (
    <>
      <div
        className="sticky top-0 z-40 hidden h-svh w-[88px] shrink-0 md:block"
        onPointerLeave={close}
        onKeyDown={(event) => event.key === "Escape" && close()}
      >
        <aside className="relative z-10 flex h-full flex-col items-center gap-3 overflow-y-auto bg-sidebar pt-4.5 pb-5 [scrollbar-width:none]">
          <Link
            href={`${base}/posts/edit`}
            aria-label="New post"
            title="New post"
            onPointerEnter={close}
            className="state-layer relative flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-tertiary-container text-on-tertiary-container outline-none transition-[border-radius] duration-300 ease-spatial hover:rounded-[28px] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-6" aria-hidden="true" />
          </Link>
          <nav aria-label="Main" className="mt-1 flex flex-col gap-3">
            {sections.map((section) => (
              <Destination
                key={section.title}
                section={section}
                active={section.title === current?.title}
                href={`${base}/${section.items[0].path}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOpenTitle(section.title)}
                onClick={close}
              />
            ))}
          </nav>
          <div className="mt-auto flex flex-col items-center gap-2.5 pt-4" onPointerEnter={close}>
            {tools}
          </div>
        </aside>
        {open && (
          <div
            key={open.title}
            className="absolute inset-y-0 left-full w-72 rounded-r-panel border-l bg-sidebar p-4 shadow-3 duration-300 ease-emphasized animate-in fade-in slide-in-from-left-6"
          >
            <p className="px-5 pt-4 pb-5 text-3xl font-[475]">{open.title}</p>
            <ul className="space-y-1">
              {open.items.map((item) => (
                <li key={item.path}>
                  <Link
                    href={`${base}/${item.path}`}
                    onClick={close}
                    tabIndex={-1}
                    className={cn(
                      "state-layer relative flex h-14 items-center gap-4 rounded-full px-5 text-base font-medium",
                      item.path === currentItem?.path
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-6" aria-hidden="true" />
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 px-4 pt-3 pb-1 md:hidden">
        <span className="mr-auto truncate text-xl font-medium">{workspace.name.trim() || workspace.slug}</span>
        {tools}
      </div>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around bg-sidebar px-1 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
      >
        {sections.map((section) => (
          <Destination
            key={section.title}
            section={section}
            active={section.title === current?.title}
            href={`${base}/${section.items[0].path}`}
          />
        ))}
      </nav>
    </>
  );
}
