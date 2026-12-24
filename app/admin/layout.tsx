import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { sessionFor } from "@/lib/server/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await sessionFor((await cookies()).get("fullbleed_session")?.value);
  if (!session) redirect("/login");
  if (!session.is_platform_admin) redirect(`/workspace/${session.workspace_slug}/dashboard`);

  return (
    <div className="min-h-screen bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-sidebar px-6 py-4">
        <span className="text-2xl font-[475]">Platform admin</span>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Platform administration">
          <Button asChild variant="ghost"><Link href="/admin">Users</Link></Button>
          <Button asChild variant="ghost"><Link href="/admin/notices">Notices</Link></Button>
          <Button asChild variant="secondary"><Link href={`/workspace/${session.workspace_slug}/dashboard`}>Back to dashboard</Link></Button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-2 pt-10 md:p-10">{children}</main>
      <Toaster />
    </div>
  );
}
