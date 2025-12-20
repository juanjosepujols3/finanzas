"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { categorySchema } from "@/lib/schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { Category } from "@/types";

export type CategoryFormValues = z.infer<typeof categorySchema>;

export default function CategoryForm({
  initialValues,
  onSubmit
}: {
  initialValues?: Partial<Category>;
  onSubmit: (values: CategoryFormValues) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      icon: initialValues?.icon ?? "wallet",
      colorKey: initialValues?.colorKey ?? "slate"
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
          <Label htmlFor="icon">Icono</Label>
          <Input id="icon" {...register("icon")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="colorKey">Color</Label>
          <Input id="colorKey" {...register("colorKey")} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  );
}
