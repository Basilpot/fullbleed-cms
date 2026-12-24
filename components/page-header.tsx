"use client";

import * as React from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";

import { useNav } from "@/components/app-nav";
import { HeroArt } from "@/components/hero-art";
import { cn } from "@/lib/utils";

// The top of every dashboard page: a large title beside art for its section, then tabs
// for the section's other pages.
export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  const { base, sections, section, item } = useNav();

  return (
    <div className="mb-2 flex flex-col gap-2">
      <div className="grid gap-2 lg:grid-cols-[3fr_2fr]">
        <header className="flex min-h-56 flex-col justify-center rounded-panel bg-card p-7 md:min-h-80 md:p-14">
          <h1 className="text-5xl leading-[1.09] font-[475] text-balance md:text-7xl xl:text-[88px]">{title}</h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-lg md:text-[22px] md:leading-[30px]">{description}</p>
          ) : null}
          {children ? <div className="mt-8 flex flex-wrap items-center gap-2">{children}</div> : null}
        </header>
        <HeroArt
          icon={item?.icon ?? UserRound}
          scene={section ? sections.indexOf(section) : 3}
          className="hidden lg:block"
        />
      </div>
      {section && section.items.length > 1 && (
        <nav aria-label={section.title} className="flex rounded-full bg-card">
          {section.items.map((tab) => {
            const active = tab.path === item?.path;
            return (
              <Link
                key={tab.path}
                href={`${base}/${tab.path}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "state-layer relative flex h-17 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-xs font-medium outline-none focus-visible:outline-[3px] focus-visible:outline-ring sm:flex-row sm:gap-3 sm:text-base",
                  active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground",
                )}
              >
                <tab.icon className="size-5 sm:size-6" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
                {tab.title}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
