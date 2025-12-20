"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import GoalForm, { GoalFormValues } from "@/components/goal-form";
import Money from "@/components/money";
import EmptyState from "@/components/empty-state";
import ConfirmDialog from "@/components/confirm-dialog";
import { useFinanceStore } from "@/lib/store";
import { createId } from "@/lib/id";
import { getGoalProgress } from "@/lib/analytics";
import { toast } from "sonner";
import Portal from "@/components/ui/portal";

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal } = useFinanceStore(
    (state) => ({
      goals: state.goals,
      addGoal: state.addGoal,
      updateGoal: state.updateGoal,
      deleteGoal: state.deleteGoal
    })
  );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const editingGoal = goals.find((goal) => goal.id === editing);

  const handleSave = (values: GoalFormValues) => {
    if (editingGoal) {
      updateGoal(editingGoal.id, values);
      toast.success("Meta actualizada");
    } else {
      addGoal({
        id: createId("goal"),
        createdAt: new Date().toISOString(),
        ...values
      });
      toast.success("Meta creada");
    }
    setEditing(null);
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Metas de ahorro</CardTitle>
            <p className="text-sm text-muted-foreground">
              Visualiza el progreso y si vas en camino.
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>Nueva meta</Button>
        </CardHeader>
        <CardContent>
          {goals.length === 0 ? (
            <EmptyState title="No hay metas" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {goals.map((goal) => {
                const progress = getGoalProgress(goal);
                const onTrack = progress.onTrack;
                return (
                  <div
                    key={goal.id}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{goal.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Fecha limite: {goal.targetDate}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          onTrack
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-rose-500/15 text-rose-500"
                        }`}
                      >
                        {onTrack ? "On track" : "Off track"}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm">
                      <span>Progreso</span>
                      <span>{progress.percent}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-accent"
                        style={{ width: `${Math.min(progress.percent, 100)}%` }}
                      />
                    </div>
                    <div className="mt-4 text-sm text-muted-foreground">
                      <p>
                        Actual: <Money value={goal.currentAmount} /> de{" "}
                        <Money value={goal.targetAmount} />
                      </p>
                      <p>
                        Aporte sugerido: <Money value={progress.monthlyTarget} />
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditing(goal.id);
                          setOpen(true);
                        }}
                      >
                        Editar
                      </Button>
                      <ConfirmDialog
                        title="Eliminar meta"
                        description="Se eliminara la meta seleccionada."
                        onConfirm={() => {
                          deleteGoal(goal.id);
                          toast.success("Meta eliminada");
                        }}
                      >
                        {(openDialog) => (
                          <Button variant="destructive" onClick={openDialog}>
                            Eliminar
                          </Button>
                        )}
                      </ConfirmDialog>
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
            <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingGoal ? "Editar meta" : "Nueva meta"}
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
                <GoalForm
                  initialValues={editingGoal ?? undefined}
                  onSubmit={handleSave}
                />
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
