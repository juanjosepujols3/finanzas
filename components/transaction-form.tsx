"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { transactionSchema } from "@/lib/schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { Category, Transaction } from "@/types";

export type TransactionFormValues = z.infer<typeof transactionSchema>;

export default function TransactionForm({
  categories,
  initialValues,
  onSubmit,
  submitLabel = "Guardar",
  defaultDate
}: {
  categories: Category[];
  initialValues?: Partial<Transaction>;
  onSubmit: (values: TransactionFormValues) => void;
  submitLabel?: string;
  defaultDate?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: initialValues?.type ?? "expense",
      amount: initialValues?.amount ?? 0,
      date:
        initialValues?.date ??
        defaultDate ??
        new Date().toISOString().slice(0, 10),
      categoryId: initialValues?.categoryId ?? categories[0]?.id ?? "",
      note: initialValues?.note ?? "",
      method: initialValues?.method ?? "card",
      recurring: initialValues?.recurring ?? false
    }
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="type">Tipo</Label>
          <Select id="type" {...register("type")}> 
            <option value="income">Ingreso</option>
            <option value="expense">Gasto</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount">Monto</Label>
          <Input id="amount" type="number" step="0.01" {...register("amount")} />
          {errors.amount && (
            <p className="text-xs text-destructive">Monto invalido</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Fecha</Label>
          <Input id="date" type="date" {...register("date")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="categoryId">Categoria</Label>
          <Select id="categoryId" {...register("categoryId")}> 
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="method">Metodo</Label>
          <Select id="method" {...register("method")}> 
            <option value="cash">Efectivo</option>
            <option value="card">Tarjeta</option>
            <option value="transfer">Transferencia</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="recurring">Recurrente</Label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm">
            <input id="recurring" type="checkbox" {...register("recurring")} />
            <span>Marcar como recurrente</span>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="note">Nota</Label>
        <Textarea id="note" {...register("note")} />
      </div>
      <div className="flex justify-end">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
