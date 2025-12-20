"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import TransactionForm from "@/components/transaction-form";
import { useFinanceStore } from "@/lib/store";
import { createId } from "@/lib/id";
import { toast } from "sonner";
import Portal from "@/components/ui/portal";

export default function QuickAddDialog() {
  const [open, setOpen] = useState(false);
  const categories = useFinanceStore((state) => state.categories);
  const addTransaction = useFinanceStore((state) => state.addTransaction);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Nueva transaccion</Button>
      {open && (
        <Portal>
          <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 sm:p-6">
            <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Nueva transaccion</h3>
                  <p className="text-sm text-muted-foreground">
                    Registra ingresos o gastos en segundos.
                  </p>
                </div>
                <Button variant="ghost" onClick={() => setOpen(false)}>
                  Cerrar
                </Button>
              </div>
              <div className="mt-4">
                <TransactionForm
                  categories={categories}
                  onSubmit={(values) => {
                    addTransaction({
                      id: createId("tx"),
                      createdAt: new Date().toISOString(),
                      ...values
                    });
                    toast.success("Transaccion creada");
                    setOpen(false);
                  }}
                  submitLabel="Guardar"
                />
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
