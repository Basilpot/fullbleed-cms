import { cookies } from "next/headers";
import { AppNav, NavProvider } from "@/components/app-nav";
import { Toaster } from "@/components/ui/sonner";
import { redirect } from "next/navigation";
import { LAST_WORKSPACE_COOKIE, landingSessionFor, sessionFor, workspacesFor } from "@/lib/server/auth";
import { RememberWorkspace } from "@/components/remember-workspace";

const FALLBACK_NAME = "Fullbleed";

const AdminDashboardLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;
  const cookieStore = await cookies();

  const token = cookieStore.get("fullbleed_session")?.value;
  // Scoped first so multi-workspace members can open a workspace that isn't their
  // newest; unscoped fallback resolves their real workspace instead of /login.
  const [scoped, workspaces] = await Promise.all([sessionFor(token, slug), workspacesFor(token)]);
  const session = scoped ?? (await landingSessionFor(token, cookieStore.get(LAST_WORKSPACE_COOKIE)?.value));
  if (!session) redirect("/login");
  if (session.workspace_slug !== slug) redirect(`/workspace/${session.workspace_slug}/dashboard`);

  const workspace = workspaces.find((option) => option.slug === slug) ?? {
    slug,
    name: session.workspace_name ?? FALLBACK_NAME,
    role: "editor" as const,
  };

  return (
    <NavProvider base={`/workspace/${slug}`} role={workspace.role}>
      <div className="flex min-h-svh flex-col md:flex-row">
        <AppNav
          workspace={workspace}
          workspaces={workspaces.length ? workspaces : [workspace]}
          user={{ name: session.name, email: session.email }}
        />
        <main className="min-w-0 flex-1 p-2 pb-28 md:pb-2">{children}</main>
      </div>
      <Toaster />
      <RememberWorkspace slug={slug} />
    </NavProvider>
  );
};

export default AdminDashboardLayout;