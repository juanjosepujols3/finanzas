"use client";

import { useFinanceStore } from "@/lib/store";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function Money({
  value,
  className
}: {
  value: number;
  className?: string;
}) {
  const { currency, locale } = useFinanceStore((state) => state.settings);

  return (
    <span className={cn("tabular-nums", className)}>
      {formatCurrency(value, currency, locale)}
    </span>
  );
}
