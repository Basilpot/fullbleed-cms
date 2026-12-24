"use client";

import Link from "next/link";
import { safeNext } from "@/lib/safe-next";
import { readJson } from "@/lib/read-json";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  return <main className="flex min-h-[75vh] items-center justify-center p-6"><Card className="w-full max-w-md rounded-2xl p-6"><CardHeader className="flex flex-col items-center gap-2 text-center pb-2"><Link href="/" className="flex flex-row items-center gap-2"><img src="/fullbleed-logo.svg" alt="Fullbleed" className="h-8 w-auto" /></Link><CardTitle className="text-2xl leading-8 font-normal">Create Fullbleed workspace</CardTitle></CardHeader><CardContent><form action={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="name">Your name</Label><Input id="name" name="name" required /></div><div className="space-y-2"><Label htmlFor="workspaceName">Workspace</Label><Input id="workspaceName" name="workspaceName" required /></div><div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required /></div><div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" minLength={12} required /></div><Button className="w-full" disabled={pending}>{pending ? "Creating…" : "Create workspace"}</Button></form><p className="mt-4 text-center text-sm text-muted-foreground">Already have access? <Link className="text-primary underline" href="/login">Login</Link></p></CardContent></Card><Toaster /></main>;
}

// useSearchParams needs a Suspense boundary, or the production render fails.
export default function SignupPage() {
  return <Suspense><SignupForm /></Suspense>;
}
