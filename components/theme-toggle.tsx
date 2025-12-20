"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useFinanceStore } from "@/lib/store";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const setSettings = useFinanceStore((state) => state.setSettings);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Cambiar tema"
      onClick={() => {
        const next = theme === "dark" ? "light" : "dark";
        setTheme(next);
        setSettings({ theme: next });
      }}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
