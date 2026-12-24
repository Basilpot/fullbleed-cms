"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Switch between light and dark"
      title="Light or dark"
      onClick={() => {
        const light = document.documentElement.classList.toggle("light");
        try {
          localStorage.setItem("theme", light ? "light" : "dark");
        } catch {
          // Storage can be blocked; the switch still works until reload.
        }
      }}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
