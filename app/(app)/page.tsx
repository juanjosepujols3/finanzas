"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Money from "@/components/money";
import CategoryBadge from "@/components/category-badge";
import EmptyState from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { useHydrated } from "@/lib/use-hydrated";
import {
  filterByMonth,
  getCategoryTotals,
  sumByType
} from "@/lib/analytics";
import { formatMonthLabel } from "@/lib/format";

export default function DashboardPage() {
  const { selectedMonth } = useUIStore();
  const hydrated = useHydrated();
  const { transactions, categories } = useFinanceStore((state) => ({
    transactions: state.transactions,
    categories: state.categories
  }));

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const monthTransactions = filterByMonth(transactions, selectedMonth);
  const totalIncome = sumByType(monthTransactions, "income");
  const totalExpense = sumByType(monthTransactions, "expense");
  const balance = totalIncome - totalExpense;
  const categoryTotals = getCategoryTotals(
    monthTransactions.filter((tx) => tx.type === "expense"),
    categories
  );

  const lastSixMonths = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    const monthKey = date.toISOString().slice(0, 7);
    const data = filterByMonth(transactions, monthKey);
    return {
      month: formatMonthLabel(date),
      income: sumByType(data, "income"),
      expense: sumByType(data, "expense")
    };
  });

  const latestTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-card to-muted/70">
          <CardHeader>
            <CardTitle>Balance del mes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              <Money value={balance} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Ingresos menos gastos.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ingresos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-emerald-500">
              <Money value={totalIncome} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Total de ingresos del mes.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gastos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-rose-500">
              <Money value={totalExpense} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Total de gastos del mes.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ultimos 6 meses</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lastSixMonths}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="income" />
                <Area type="monotone" dataKey="expense" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gastos por categoria</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {categoryTotals.length === 0 ? (
              <EmptyState title="No hay gastos este mes" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryTotals}
                    dataKey="total"
                    nameKey="category.name"
                    innerRadius={50}
                    outerRadius={80}
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 categorias</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {categoryTotals.slice(0, 5).length === 0 ? (
              <EmptyState title="Sin categorias destacadas" />
            ) : (
              categoryTotals.slice(0, 5).map((item) => (
                <div key={item.category.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <CategoryBadge category={item.category} />
                    <Money value={item.total} />
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-accent"
                      style={{ width: `${Math.min((item.total / totalExpense) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ultimas transacciones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestTransactions.length === 0 ? (
              <EmptyState title="Sin transacciones" />
            ) : (
              latestTransactions.map((tx) => {
                const category = categories.find((cat) => cat.id === tx.categoryId);
                return (
                  <div key={tx.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {tx.note || "Transaccion"}
                      </p>
                      <p className="text-xs text-muted-foreground">{tx.date}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={
                          tx.type === "income"
                            ? "text-sm font-semibold text-emerald-500"
                            : "text-sm font-semibold text-rose-500"
                        }
                      >
                        <Money value={tx.amount} />
                      </p>
                      <CategoryBadge category={category} className="mt-1" />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
