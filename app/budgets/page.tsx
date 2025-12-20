"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BudgetForm from "@/components/budget-form";
import Money from "@/components/money";
import EmptyState from "@/components/empty-state";
import CategoryBadge from "@/components/category-badge";
import ConfirmDialog from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useFinanceStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { filterByMonth, getCategoryTotals, getBudgetStatus } from "@/lib/analytics";
import { createId } from "@/lib/id";
import { toast } from "sonner";

export default function BudgetsPage() {
  const { selectedMonth } = useUIStore();
  const {
    budgets,
    categories,
    transactions,
    addBudget,
    deleteBudget,
    updateBudget
  } = useFinanceStore((state) => ({
    budgets: state.budgets,
    categories: state.categories,
    transactions: state.transactions,
    addBudget: state.addBudget,
    deleteBudget: state.deleteBudget,
    updateBudget: state.updateBudget
  }));

  const monthTransactions = filterByMonth(transactions, selectedMonth).filter(
    (tx) => tx.type === "expense"
  );
  const categoryTotals = getCategoryTotals(monthTransactions, categories);
  const status = getBudgetStatus(budgets, categoryTotals);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Presupuestos por categoria</CardTitle>
          <p className="text-sm text-muted-foreground">
            Define limites mensuales y recibe alertas visuales.
          </p>
        </CardHeader>
        <CardContent>
          <BudgetForm
            categories={categories}
            onSubmit={(values) => {
              const existing = budgets.find(
                (item) => item.categoryId === values.categoryId
              );
              if (existing) {
                updateBudget(existing.id, { monthlyLimit: values.monthlyLimit });
                toast.success("Presupuesto actualizado");
                return;
              }
              addBudget({
                id: createId("budget"),
                categoryId: values.categoryId,
                monthlyLimit: values.monthlyLimit
              });
              toast.success("Presupuesto creado");
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estado del mes</CardTitle>
        </CardHeader>
        <CardContent>
          {status.length === 0 ? (
            <EmptyState title="No hay presupuestos" />
          ) : (
            <div className="space-y-4">
              {status.map((item) => {
                const category = categories.find(
                  (cat) => cat.id === item.budget.categoryId
                );
                const alertColor =
                  item.percent >= 100
                    ? "bg-destructive"
                    : item.percent >= 80
                      ? "bg-amber-500"
                      : "bg-emerald-500";
                return (
                  <div
                    key={item.budget.id}
                    className="rounded-2xl border border-border bg-card px-4 py-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <CategoryBadge category={category} />
                        <p className="mt-2 text-sm text-muted-foreground">
                          Limite: <Money value={item.budget.monthlyLimit} />
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">
                          <Money value={item.spent} /> gastado
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.percent}% usado
                        </p>
                      </div>
                      <ConfirmDialog
                        title="Eliminar presupuesto"
                        description="Se eliminara el limite de esta categoria."
                        onConfirm={() => {
                          deleteBudget(item.budget.id);
                          toast.success("Presupuesto eliminado");
                        }}
                      >
                        {(openDialog) => (
                          <Button variant="outline" onClick={openDialog}>
                            Eliminar
                          </Button>
                        )}
                      </ConfirmDialog>
                    </div>
                    <div className="mt-3 h-2 w-full rounded-full bg-muted">
                      <div
                        className={`h-2 rounded-full ${alertColor}`}
                        style={{ width: `${Math.min(item.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
