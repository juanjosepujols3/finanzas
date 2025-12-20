"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { budgetSchema } from "@/lib/schema";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Category } from "@/types";

export type BudgetFormValues = z.infer<typeof budgetSchema>;

export default function BudgetForm({
  categories,
  onSubmit
}: {
  categories: Category[];
  onSubmit: (values: BudgetFormValues) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: categories[0]?.id ?? "",
      monthlyLimit: 0
    }
  });

  return (
    <form
      className="flex flex-col gap-3 md:flex-row md:items-end"
      onSubmit={handleSubmit((values) => {
        onSubmit(values);
        reset();
      })}
    >
      <div className="flex-1">
        <Select {...register("categoryId")}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        {errors.categoryId && (
          <p className="text-xs text-destructive">Selecciona una categoria</p>
        )}
      </div>
      <div className="flex-1">
        <Input type="number" step="0.01" {...register("monthlyLimit")} />
        {errors.monthlyLimit && (
          <p className="text-xs text-destructive">Monto invalido</p>
        )}
      </div>
      <Button type="submit">Guardar</Button>
    </form>
  );
}
