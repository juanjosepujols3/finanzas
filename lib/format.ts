import type { Currency, Locale } from "@/types";

export function formatCurrency(
  value: number,
  currency: Currency,
  locale: Locale
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatCompact(
  value: number,
  currency: Currency,
  locale: Locale
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

export function formatMonthLabel(date: Date) {
  return date.toLocaleDateString("es-DO", { month: "short", year: "numeric" });
}

export function formatDayLabel(dateString: string) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("es-DO", {
    weekday: "short",
    day: "2-digit",
    month: "short"
  });
}
