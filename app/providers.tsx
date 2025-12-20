"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import ThemeSync from "@/components/theme-sync";

export default function Providers({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      {children}
      <ThemeSync />
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
