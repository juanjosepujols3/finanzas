"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { Search, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import TransactionForm, {
  TransactionFormValues
} from "@/components/transaction-form";
import ConfirmDialog from "@/components/confirm-dialog";
import Money from "@/components/money";
import CategoryBadge from "@/components/category-badge";
import EmptyState from "@/components/empty-state";
import { useFinanceStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { createId } from "@/lib/id";
import { toast } from "sonner";
import Portal from "@/components/ui/portal";

export default function TransactionsPage() {
  const searchRef = useRef<HTMLInputElement>(null);
  const { selectedMonth } = useUIStore();
  const {
    transactions,
    categories,
    addTransaction,
    updateTransaction,
    deleteTransaction
  } = useFinanceStore((state) => ({
    transactions: state.transactions,
    categories: state.categories,
    addTransaction: state.addTransaction,
    updateTransaction: state.updateTransaction,
    deleteTransaction: state.deleteTransaction
  }));

  const [filters, setFilters] = useState({
    month: selectedMonth,
    type: "all",
    categoryId: "all",
    query: ""
  });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, month: selectedMonth }));
  }, [selectedMonth]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "n") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (filters.month && !tx.date.startsWith(filters.month)) return false;
      if (filters.type !== "all" && tx.type !== filters.type) return false;
      if (filters.categoryId !== "all" && tx.categoryId !== filters.categoryId)
        return false;
      if (
        filters.query &&
        !tx.note?.toLowerCase().includes(filters.query.toLowerCase())
      )
        return false;
      return true;
    });
  }, [transactions, filters]);

  const editingTransaction = transactions.find((tx) => tx.id === editing);

  const handleSave = (values: TransactionFormValues) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, values);
      toast.success("Transaccion actualizada");
    } else {
      addTransaction({
        id: createId("tx"),
        createdAt: new Date().toISOString(),
        ...values
      });
      toast.success("Transaccion creada");
    }
    setEditing(null);
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Transacciones</CardTitle>
            <p className="text-sm text-muted-foreground">
              Gestiona ingresos y gastos con filtros rapidos.
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>Nueva transaccion</Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchRef}
              placeholder="Buscar por nota"
              className="pl-9"
              value={filters.query}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, query: event.target.value }))
              }
            />
          </div>
          <Select
            value={filters.type}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, type: event.target.value }))
            }
          >
            <option value="all">Todos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </Select>
          <Select
            value={filters.categoryId}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, categoryId: event.target.value }))
            }
          >
            <option value="all">Todas las categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <EmptyState title="No hay transacciones" />
          ) : (
            <div className="space-y-4">
              {filtered.map((tx) => {
                const category = categories.find((cat) => cat.id === tx.categoryId);
                return (
                  <div
                    key={tx.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-card px-4 py-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {tx.note || "Transaccion"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span>{tx.method}</span>
                        {tx.recurring && (
                          <span className="rounded-full bg-muted px-2 py-0.5">
                            Recurrente
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <CategoryBadge category={category} />
                      <span
                        className={
                          tx.type === "income"
                            ? "text-sm font-semibold text-emerald-500"
                            : "text-sm font-semibold text-rose-500"
                        }
                      >
                        <Money value={tx.amount} />
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setEditing(tx.id);
                            setOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <ConfirmDialog
                          title="Eliminar transaccion"
                          description="Esta accion no se puede deshacer."
                          onConfirm={() => {
                            deleteTransaction(tx.id);
                            toast.success("Transaccion eliminada");
                          }}
                        >
                          {(openDialog) => (
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={openDialog}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </ConfirmDialog>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {open && (
        <Portal>
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 sm:p-6">
            <div className="max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingTransaction ? "Editar transaccion" : "Nueva transaccion"}
                </h3>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setOpen(false);
                    setEditing(null);
                  }}
                >
                  Cerrar
                </Button>
              </div>
              <div className="mt-4">
                <TransactionForm
                  categories={categories}
                  initialValues={editingTransaction ?? undefined}
                  onSubmit={handleSave}
                  submitLabel={editingTransaction ? "Guardar" : "Crear"}
                />
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
