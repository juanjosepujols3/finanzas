"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { navItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/ui-store";

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen border-r border-border bg-card/60 px-4 py-6 backdrop-blur md:flex md:flex-col",
        sidebarCollapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex items-center justify-between">
        <div className={cn("flex items-center gap-3", sidebarCollapsed && "justify-center")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            FP
          </div>
          {!sidebarCollapsed && (
            <div>
              <p className="text-sm font-semibold">Finanzas</p>
              <p className="text-xs text-muted-foreground">Personal</p>
            </div>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className="rounded-full p-1 text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className={cn("h-4 w-4 transition", sidebarCollapsed && "rotate-180")} />
        </button>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                sidebarCollapsed && "justify-center"
              )}
            >
              <Icon className="h-4 w-4" />
              {!sidebarCollapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {!sidebarCollapsed && (
        <div className="mt-auto rounded-2xl border border-border bg-muted/50 p-4">
          <p className="text-sm font-medium">Resumen rapido</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Todo lo que necesitas para controlar tus finanzas.
          </p>
        </div>
      )}
    </aside>
  );
}
