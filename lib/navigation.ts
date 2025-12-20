import {
  LayoutGrid,
  Receipt,
  PiggyBank,
  Target,
  Settings
} from "lucide-react";

export const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/transactions", label: "Transacciones", icon: Receipt },
  { href: "/budgets", label: "Presupuestos", icon: PiggyBank },
  { href: "/goals", label: "Metas", icon: Target },
  { href: "/settings", label: "Ajustes", icon: Settings }
];
