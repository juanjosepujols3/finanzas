"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { goalSchema } from "@/lib/schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { Goal } from "@/types";

export type GoalFormValues = z.infer<typeof goalSchema>;

export default function GoalForm({
  initialValues,
  onSubmit
}: {
  initialValues?: Partial<Goal>;
  onSubmit: (values: GoalFormValues) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      targetAmount: initialValues?.targetAmount ?? 0,
      targetDate:
        initialValues?.targetDate ?? new Date().toISOString().slice(0, 10),
      currentAmount: initialValues?.currentAmount ?? 0
    }
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" {...register("name")} />
        {errors.name && (
          <p className="text-xs text-destructive">Nombre requerido</p>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="targetAmount">Meta</Label>
          <Input id="targetAmount" type="number" {...register("targetAmount")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currentAmount">Ahorro actual</Label>
          <Input
            id="currentAmount"
            type="number"
            {...register("currentAmount")}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="targetDate">Fecha limite</Label>
        <Input id="targetDate" type="date" {...register("targetDate")} />
      </div>
      <div className="flex justify-end">
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  );
}
