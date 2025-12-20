"use client";

import MonthPicker from "@/components/month-picker";
import ThemeToggle from "@/components/theme-toggle";
import QuickAddDialog from "@/components/quick-add-dialog";
import { useUIStore } from "@/lib/ui-store";
import { useHydrated } from "@/lib/use-hydrated";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function Header() {
  const hydrated = useHydrated();
  const { selectedMonth, setSelectedMonth } = useUIStore();
  const pathname = usePathname();
  const { data } = useSession();
  const titleMap: Record<string, string> = {
    "/": "Dashboard",
    "/transactions": "Transacciones",
    "/budgets": "Presupuestos",
    "/goals": "Metas",
    "/settings": "Ajustes"
  };
  const title = titleMap[pathname] ?? "Finanzas";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-6 py-4 backdrop-blur md:px-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Finanzas personales
          </p>
          <h1 className="text-2xl font-semibold">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {hydrated && (
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
          )}
          {pathname !== "/transactions" && <QuickAddDialog />}
          <ThemeToggle />
          {data?.user && (
            <Button variant="outline" onClick={() => signOut()}>
              Salir
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
