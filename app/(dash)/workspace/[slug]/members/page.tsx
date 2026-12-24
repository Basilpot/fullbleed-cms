"use client";

import { useCallback, useEffect, useState } from "react";
import { readJson } from "@/lib/read-json";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Trash2, UserPlus, Copy, RefreshCw } from "lucide-react";

type Member = { id: string; name: string; email: string; imageUrl: string | null; role: "owner" | "editor"; createdAt: string };
// password is null when the email already had an account (it keeps its own).
type Credentials = { name: string; email: string; password: string | null; loginUrl: string; workspaceName: string | null };

const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

function generatePassword(length = 16) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length]).join("");
}

export default function MembersPage() {
  const params = useParams();
  const slug = String(params.slug ?? "");
  const [members, setMembers] = useState<Member[]>([]);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState(() => generatePassword());
  const [newRole, setNewRole] = useState<"owner" | "editor">("editor");
  const [adding, setAdding] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<Member | null>(null);

  const membersUrl = useCallback(
    (path = "") => `/api/members${path}?workspace=${encodeURIComponent(slug)}`,
    [slug],
  );

  async function load() {
    const res = await fetch(membersUrl(), { credentials: "include" });
    const data = await readJson(res);
    if (!res.ok) {
      toast.error(data?.error || "Failed to load members");
      return;
    }
    setMembers(data?.data?.members ?? []);
    setLoading(false);
  }

  useEffect(() => {
    if (!slug) return;
    fetch(membersUrl(), { credentials: "include" })
      .then(async (res) => {
        const data = await readJson(res);
        if (!res.ok) throw new Error(data?.error || "Failed to load members");
        setMembers(data?.data?.members ?? []);
      })
      .catch((e: any) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [slug, membersUrl]);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setAdding(true);
    const res = await fetch(membersUrl(), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName, email: newEmail, password: newPassword, role: newRole }),
    });
    const payload = await readJson(res);
    setAdding(false);
    if (!res.ok) {
      toast.error(payload?.error || "Could not add member");
      return;
    }
    const created = Boolean(payload?.data?.created);
    setCredentials({
      name: payload?.data?.name ?? newName,
      email: payload?.data?.email ?? newEmail.trim(),
      password: created ? newPassword : null,
      loginUrl: `${window.location.origin}/login`,
      workspaceName: payload?.data?.workspaceName ?? null,
    });
    toast.success(created ? "Account created. Share the login details below." : "Existing account added to this workspace.");
    setNewName("");
    setNewEmail("");
    setNewPassword(generatePassword());
    setNewRole("editor");
    load();
  }

  async function copyCredentials() {
    if (!credentials) return;
    const text = [
      `Login: ${credentials.loginUrl}`,
      `Email: ${credentials.email}`,
      credentials.password
        ? `Password: ${credentials.password}`
        : `Password: your existing Fullbleed password. Then pick ${credentials.workspaceName ?? "this workspace"} from the workspace menu at the top of the sidebar.`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Login details copied");
    } catch {
      toast.error("Clipboard blocked — copy the details manually");
    }
  }

  async function setRole(member: Member, role: "owner" | "editor") {
    const res = await fetch(membersUrl(`/${member.id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const payload = await readJson(res);
    if (!res.ok) {
      toast.error(payload?.error || "Failed to update role");
      return;
    }
    toast.success(`${member.name} is now ${role}`);
    load();
  }

  async function removeMember(member: Member) {
    const res = await fetch(membersUrl(`/${member.id}`), { method: "DELETE", credentials: "include" });
    const payload = await readJson(res);
    if (!res.ok) {
      toast.error(payload?.error || "Failed to remove member");
      return;
    }
    toast.success("Member removed");
    load();
  }

  return (
    <div className="space-y-2">
      <PageHeader title="Members" description="People with access to this workspace" />

      <form onSubmit={addMember} className="flex flex-wrap items-end gap-3 rounded-panel bg-card p-6 md:p-8">
        <div className="flex w-full flex-col gap-2.5 sm:w-auto">
          <Label htmlFor="member-name">Name</Label>
          <Input id="member-name" placeholder="Jane Doe" value={newName} onChange={(e) => setNewName(e.target.value)} className="sm:min-w-48" />
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto">
          <Label htmlFor="member-email">Email</Label>
          <Input
            id="member-email"
            type="email"
            required
            placeholder="teammate@example.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="sm:min-w-64"
          />
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto">
          <Label htmlFor="member-password">Password</Label>
          <div className="flex items-center gap-1">
            <Input
              id="member-password"
              minLength={12}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="font-mono sm:min-w-48"
              autoComplete="off"
            />
            <Button type="button" variant="outline" size="icon" onClick={() => setNewPassword(generatePassword())} aria-label="Generate password">
              <RefreshCw />
            </Button>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto">
          <Label htmlFor="member-role">Role</Label>
          <Select value={newRole} onValueChange={(role) => setNewRole(role as "owner" | "editor")}>
            <SelectTrigger id="member-role" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="editor">Editor</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="ml-auto" disabled={adding}>
          <UserPlus /> {adding ? "Adding…" : "Add member"}
        </Button>
        <p className="w-full text-sm text-muted-foreground">
          Creates a login for a new email and adds it to this workspace — no email is sent. If the email already has a Fullbleed account,
          they keep their own password (the one above is ignored) and switch to this workspace from the workspace menu.
        </p>
      </form>

      {credentials && (
        <div className="rounded-lg bg-primary-container p-4 text-sm text-on-primary-container">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-medium">
              {credentials.password
                ? `Share these login details with ${credentials.name || credentials.email}`
                : `${credentials.email} already has a Fullbleed account`}
            </span>
            <Button variant="ghost" size="sm" className="ml-auto" onClick={copyCredentials}>
              <Copy /> Copy
            </Button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-sm bg-surface-lowest px-3 py-2 text-foreground font-mono text-xs break-all">
            <dt className="text-muted-foreground">Login</dt>
            <dd>{credentials.loginUrl}</dd>
            <dt className="text-muted-foreground">Email</dt>
            <dd>{credentials.email}</dd>
            <dt className="text-muted-foreground">Password</dt>
            <dd>{credentials.password ?? "Their own existing password"}</dd>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">
            {credentials.password
              ? "The password is not shown again once you leave this page."
              : `No new password was set. After logging in they open ${credentials.workspaceName ?? "this workspace"} from the workspace menu at the top of the sidebar.`}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-panel bg-card">
        <div className="border-b px-6 py-5 text-2xl font-[475]">Members</div>
        {loading ? (
          <div className="p-4 text-sm text-muted-foreground">Loading…</div>
        ) : members.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">No members yet.</div>
        ) : (
          <ul className="divide-y">
            {members.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center gap-4 px-6 py-5">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container text-lg font-medium">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{member.name}</span>
                  </div>
                  <div className="truncate text-sm text-muted-foreground">{member.email}</div>
                </div>
                <Select value={member.role} onValueChange={(role) => setRole(member, role as "owner" | "editor")}>
                  <SelectTrigger className="w-32" aria-label={`Role for ${member.name}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="owner">Owner</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="ghost" size="icon" onClick={() => setRemoving(member)} aria-label={`Remove ${member.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name ?? "member"}?`}
        description={
          <>
            {removing?.email} will lose access to this workspace immediately. Their account is kept, so you can add them back
            later.
          </>
        }
        confirmLabel="Remove member"
        pendingLabel="Removing…"
        onConfirm={() => removing && removeMember(removing)}
      />
    </div>
  );
}