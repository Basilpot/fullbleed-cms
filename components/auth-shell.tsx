import Link from "next/link";
import { Newspaper } from "lucide-react";
import { HeroArt } from "@/components/hero-art";
import { ThemeToggle } from "@/components/theme-toggle";
import { Toaster } from "@/components/ui/sonner";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="grid min-h-svh gap-2 p-2 lg:grid-cols-2">
        <div className="flex flex-col gap-10 rounded-panel bg-card p-6 md:p-12">
          <div className="flex items-center justify-between">
            <Link href="/">
              <img src="/fullbleed-logo.svg" alt="Fullbleed" className="h-9 w-auto dark:invert" />
            </Link>
            <ThemeToggle />
          </div>
          <div className="flex flex-1 items-center justify-center">{children}</div>
        </div>
        <HeroArt icon={Newspaper} className="hidden lg:block" />
      </main>
      {/* Outside the grid: inside, it would take an empty second row. */}
      <Toaster />
    </>
  );
}
