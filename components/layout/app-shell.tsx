"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import AssistantBar from "@/components/ai/assistant-bar";

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showAssistant = pathname === "/";

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <Sidebar />
        <div className="flex min-h-screen w-full flex-col">
          <Header />
          <main className="flex-1 px-6 pb-20 pt-6 md:px-10 md:pb-10">
            {showAssistant && (
              <div className="mb-6">
                <AssistantBar />
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
      <MobileNav />
    </div>
  );
}
