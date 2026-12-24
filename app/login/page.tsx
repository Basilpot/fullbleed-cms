import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <AuthShell>
      {/* useSearchParams needs a Suspense boundary, or the production render fails. */}
      <Suspense><LoginForm /></Suspense>
    </AuthShell>
  );
}
