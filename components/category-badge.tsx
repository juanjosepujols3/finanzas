import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";
import {
  Bus,
  HeartPulse,
  Home,
  Sparkles,
  Utensils,
  Wallet
} from "lucide-react";

const iconMap = {
  utensils: Utensils,
  home: Home,
  bus: Bus,
  "heart-pulse": HeartPulse,
  sparkles: Sparkles,
  wallet: Wallet
};

export default function CategoryBadge({
  category,
  className
}: {
  category?: Category;
  className?: string;
}) {
  if (!category) return null;
  const Icon = iconMap[category.icon as keyof typeof iconMap] ?? Wallet;

  return (
    <Badge
      className={cn("gap-1.5 border-transparent bg-muted/60", className)}
    >
      <Icon className="h-3.5 w-3.5" />
      {category.name}
    </Badge>
  );
}
