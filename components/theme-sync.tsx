"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useFinanceStore } from "@/lib/store";

export default function ThemeSync() {
  const { setTheme } = useTheme();
  const theme = useFinanceStore((state) => state.settings.theme);

  useEffect(() => {
    setTheme(theme);
  }, [setTheme, theme]);

  return null;
}
