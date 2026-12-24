"use client";

import { cn } from "@/lib/utils";
import { safeNext } from "@/lib/safe-next";
import { readJson } from "@/lib/read-json";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";

type FormValues = {
  email: string;
  password: string;
};

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const { register, handleSubmit } = useForm<FormValues>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(data: FormValues) {
    try {
      setIsLoading(true);
      const res = await fetch(
        `/api/auth/login`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          cache: "no-store",
        },
      );

      const payload = await readJson(res).catch(() => ({}));

      if (res.ok) {
        toast.success("Login successful");
        router.push(next);
      } else {
        const msg = payload?.message || "Login failed";
        toast.error(msg);
      }
    } catch (err) {
      console.error("Admin login error:", err);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      {...props}
      onSubmit={handleSubmit(onSubmit)}
      className={cn("flex w-full max-w-md flex-col gap-10", className)}
    >
      <div className="flex flex-col gap-4">
        <h1 className="text-6xl leading-[1.05] font-[475] md:text-7xl">Welcome back</h1>
        <p className="text-[22px] leading-[30px] text-muted-foreground">
          Sign in to your Fullbleed workspace
        </p>
      </div>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="m@example.com"
            required
            {...register("email")}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            {...register("password")}
          />
        </Field>
        <Field>
          <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </Field>
      </FieldGroup>
      <p className="text-muted-foreground">
        New to Fullbleed?{" "}
        <Link
          className="text-primary underline underline-offset-4"
          href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
        >
          Create a workspace
        </Link>
      </p>
    </form>
  );
}