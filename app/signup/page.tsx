"use client";

import Link from "next/link";
import { safeNext } from "@/lib/safe-next";
import { readJson } from "@/lib/read-json";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Optional post-signup redirect.
  const next = safeNext(searchParams.get("next"));
  const [pending, setPending] = useState(false);
  async function submit(form: FormData) {
    setPending(true);
    const response = await fetch("/api/auth/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) });
    const payload = await readJson(response).catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      toast.error(payload.message ?? "Could not create workspace");
      return;
    }
    router.push(next);
  }
  return (
    <div className="w-full max-w-md space-y-10">
      <div className="space-y-4">
        <h1 className="text-6xl leading-[1.05] font-[475] md:text-7xl">Get started</h1>
        <p className="text-[22px] leading-[30px] text-muted-foreground">Create your Fullbleed workspace</p>
      </div>
      <form action={submit} className="space-y-6">
        <div className="space-y-2.5">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" autoComplete="name" required />
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="workspaceName">Workspace</Label>
          <Input id="workspaceName" name="workspaceName" required />
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required />
        </div>
        <Button size="lg" className="w-full" disabled={pending}>{pending ? "Creating…" : "Create workspace"}</Button>
      </form>
      <p className="text-muted-foreground">
        Already have access? <Link className="text-primary underline underline-offset-4" href="/login">Login</Link>
      </p>
    </div>
  );
}

// useSearchParams needs a Suspense boundary, or the production render fails.
export default function SignupPage() {
  return <AuthShell><Suspense><SignupForm /></Suspense></AuthShell>;
}
