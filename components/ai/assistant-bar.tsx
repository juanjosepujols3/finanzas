"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useFinanceStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { filterByMonth, getBudgetStatus, getCategoryTotals, sumByType } from "@/lib/analytics";
import { toast } from "sonner";
import type { AIAction, AIPlan } from "@/lib/ai/plan-schema";
import { createId } from "@/lib/id";
import Money from "@/components/money";

export default function AssistantBar() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [plan, setPlan] = useState<AIPlan | null>(null);
  const [actionInputs, setActionInputs] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(false);
  const [keyMasked, setKeyMasked] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");

  const { selectedMonth } = useUIStore();
  const {
    transactions,
    categories,
    budgets,
    goals,
    settings,
    addGoal,
    addTransaction
  } =
    useFinanceStore(
      (state) => ({
        transactions: state.transactions,
        categories: state.categories,
        budgets: state.budgets,
        goals: state.goals,
        settings: state.settings,
        addGoal: state.addGoal,
        addTransaction: state.addTransaction
      })
    );

  const context = useMemo(() => {
    const monthTransactions = filterByMonth(transactions, selectedMonth);
    const totalIncome = sumByType(monthTransactions, "income");
    const totalExpense = sumByType(monthTransactions, "expense");
    const balance = totalIncome - totalExpense;
    const topExpenseCategories = getCategoryTotals(
      monthTransactions.filter((tx) => tx.type === "expense"),
      categories
    )
      .slice(0, 6)
      .map((item) => ({
        name: item.category.name,
        total: item.total
      }));
    const topIncomeCategories = getCategoryTotals(
      monthTransactions.filter((tx) => tx.type === "income"),
      categories
    )
      .slice(0, 6)
      .map((item) => ({
        name: item.category.name,
        total: item.total
      }));
    const budgetStatus = getBudgetStatus(
      budgets,
      getCategoryTotals(monthTransactions, categories)
    ).map((item) => ({
      categoryId: item.budget.categoryId,
      limit: item.budget.monthlyLimit,
      spent: item.spent,
      percent: item.percent
    }));
    const latestTransactions = monthTransactions
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 12)
      .map((tx) => ({
        date: tx.date,
        type: tx.type,
        amount: tx.amount,
        category: categories.find((cat) => cat.id === tx.categoryId)?.name ?? "Otro",
        note: tx.note ?? ""
      }));
    return {
      month: selectedMonth,
      currency: settings.currency,
      locale: settings.locale,
      totals: {
        income: totalIncome,
        expense: totalExpense,
        balance
      },
      topExpenseCategories,
      topIncomeCategories,
      budgets: budgetStatus,
      goals: goals.map((goal) => ({
        name: goal.name,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        targetDate: goal.targetDate
      })),
      latestTransactions
    };
  }, [transactions, categories, budgets, goals, settings, selectedMonth]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/ai/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        setKeyMasked(data?.keyMasked ?? "");
        setModel(data?.model ?? "gpt-4o-mini");
      })
      .catch(() => {
        if (!mounted) return;
        setKeyMasked("");
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!plan?.actions?.length) {
      setActionInputs({});
      return;
    }
    const initial: Record<number, any> = {};
    plan.actions.forEach((action, index) => {
      if (action.type === "add_transaction") {
        const categoryId = categories.find(
          (cat) => cat.name.toLowerCase() === action.data.category.toLowerCase()
        )?.id;
        initial[index] = {
          amount: action.data.amount,
          date: action.data.date ?? new Date().toISOString().slice(0, 10),
          categoryId,
          method: action.data.method ?? "card",
          note: action.data.note ?? "",
          recurring: action.data.recurring ?? false,
          transactionType: action.data.transactionType
        };
      }
      if (action.type === "set_budget") {
        const categoryId = categories.find(
          (cat) => cat.name.toLowerCase() === action.data.category.toLowerCase()
        )?.id;
        initial[index] = {
          monthlyLimit: action.data.monthlyLimit,
          categoryId
        };
      }
      if (action.type === "create_goal") {
        initial[index] = {
          name: action.data.name,
          targetAmount: action.data.targetAmount,
          targetDate: action.data.targetDate ?? new Date().toISOString().slice(0, 10),
          currentAmount: action.data.currentAmount ?? 0
        };
      }
      if (action.type === "create_category") {
        initial[index] = {
          name: action.data.name,
          icon: action.data.icon ?? "wallet",
          colorKey: action.data.colorKey ?? "slate"
        };
      }
    });
    setActionInputs(initial);
  }, [plan, categories]);

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    const cleaned = prompt.trim().toLowerCase();
    if (["hola", "hello", "hey", "buenas", "buenos dias", "buenas tardes"].includes(cleaned)) {
      setReply("Hola. Dime tu meta o lo que quieres mejorar y te preparo un plan.");
      setPlan(null);
      return;
    }
    setLoading(true);
    setReply(null);
    setPlan(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, context })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message ?? "ai_error");
      }
      if (data.format === "structured") {
        setPlan(data.data);
      } else {
        const text = data.reply ?? "Sin respuesta";
        if (text.trim().startsWith("{")) {
          setReply("Listo. Para un plan mas claro, intenta describir tu meta y fecha objetivo.");
        } else {
          setReply(text);
        }
      }
    } catch (error) {
      toast.error("No se pudo generar la respuesta");
    } finally {
      setLoading(false);
    }
  };

  const planMarkdown = plan
    ? [
        `# Plan IA`,
        ``,
        plan.summary ? `## Resumen\n${plan.summary}` : null,
        plan.goal
          ? [
              `## Objetivo`,
              `- Nombre: ${plan.goal.name}`,
              `- Monto: ${plan.goal.targetAmount}`,
              plan.goal.targetDate ? `- Fecha: ${plan.goal.targetDate}` : null,
              plan.goal.currentAmount !== undefined
                ? `- Actual: ${plan.goal.currentAmount}`
                : null
            ]
          : null,
        plan.monthlyPlan?.length ? `## Plan mensual` : null,
        plan.monthlyPlan?.map(
          (item) =>
            `- ${item.month}: ${item.amount}${item.note ? ` (${item.note})` : ""}`
        ) ?? [],
        plan.adjustments?.length ? `## Ajustes` : null,
        plan.adjustments?.map(
          (item) =>
            `- ${item.category}: ${item.action} (impacto ${item.monthlyImpact})`
        ) ?? [],
        plan.alerts?.length ? `## Alertas` : null,
        plan.alerts ?? [],
        plan.checklist?.length ? `## Checklist` : null,
        plan.checklist ?? []
      ]
        .flat()
        .filter(Boolean)
        .join("\n")
    : "";

  const handleApplyAction = (action: AIAction, values: any) => {
    if (action.type === "add_transaction") {
      if (!values.categoryId) {
        toast.error("Selecciona una categoria");
        return;
      }
      addTransaction({
        id: createId("tx"),
        type: values.transactionType,
        amount: Math.abs(Number(values.amount ?? action.data.amount)),
        date: values.date ?? new Date().toISOString().slice(0, 10),
        categoryId: values.categoryId,
        note: values.note ?? "",
        method: values.method ?? "card",
        recurring: values.recurring ?? false,
        createdAt: new Date().toISOString()
      });
      toast.success("Transaccion agregada");
      return;
    }

    if (action.type === "set_budget") {
      if (!values.categoryId) {
        toast.error("Selecciona una categoria");
        return;
      }
      const existing = budgets.find((item) => item.categoryId === values.categoryId);
      if (existing) {
        useFinanceStore.getState().updateBudget(existing.id, {
          monthlyLimit: Number(values.monthlyLimit ?? action.data.monthlyLimit)
        });
      } else {
        useFinanceStore.getState().addBudget({
          id: createId("budget"),
          categoryId: values.categoryId,
          monthlyLimit: Number(values.monthlyLimit ?? action.data.monthlyLimit)
        });
      }
      toast.success("Presupuesto actualizado");
      return;
    }

    if (action.type === "create_goal") {
      addGoal({
        id: createId("goal"),
        name: values.name ?? action.data.name,
        targetAmount: Number(values.targetAmount ?? action.data.targetAmount),
        currentAmount: Number(values.currentAmount ?? action.data.currentAmount ?? 0),
        targetDate:
          values.targetDate ??
          action.data.targetDate ??
          new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString()
      });
      toast.success("Meta creada");
      return;
    }

    if (action.type === "create_category") {
      const exists = categories.some(
        (cat) => cat.name.toLowerCase() === (values.name ?? action.data.name).toLowerCase()
      );
      if (exists) {
        toast.error("La categoria ya existe");
        return;
      }
      useFinanceStore.getState().addCategory({
        id: createId("cat"),
        name: values.name ?? action.data.name,
        icon: values.icon ?? action.data.icon ?? "wallet",
        colorKey: values.colorKey ?? action.data.colorKey ?? "slate"
      });
      toast.success("Categoria creada");
    }
  };

  const downloadFile = (name: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    if (!planMarkdown) return;
    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    const html = `<!doctype html><html><head><title>Plan IA</title><style>body{font-family:Arial, sans-serif;padding:24px;} pre{white-space:pre-wrap;}</style></head><body><pre>${escapeHtml(planMarkdown)}</pre></body></html>`;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Card className="border border-border">
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Asistente IA
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Pide planes de ahorro, alertas o recomendaciones con tu data real.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setReply("")}>
            Limpiar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-muted px-2 py-1">Proveedor: OpenAI</span>
          <span className="rounded-full bg-muted px-2 py-1">Modelo: {model}</span>
          {keyMasked ? (
            <span className="rounded-full bg-muted px-2 py-1">
              Key: {keyMasked}
            </span>
          ) : (
            <span className="rounded-full bg-amber-500/20 px-2 py-1 text-amber-600">
              Configura tu key en Ajustes → Keys
            </span>
          )}
        </div>
        <Textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Ej: Quiero ahorrar 50,000 para diciembre, ¿qué plan me recomiendas?"
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Pensando..." : "Enviar"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setPrompt("Analiza mis gastos del mes y sugiere recortes.")}
          >
            Analizar gastos
          </Button>
          <Button
            variant="ghost"
            onClick={() => setPrompt("Crea un plan para ahorrar 30,000 en 6 meses.")}
          >
            Plan de ahorro
          </Button>
        </div>
        {plan && (
          <div className="space-y-4 rounded-2xl border border-border bg-muted/30 p-4">
            {plan.summary ? (
              <div>
                <p className="text-sm font-semibold">Resumen</p>
                <p className="text-sm text-muted-foreground">{plan.summary}</p>
              </div>
            ) : null}
            {plan.goal ? (
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm font-semibold">Objetivo</p>
                <div className="mt-2 grid gap-2 text-sm text-muted-foreground">
                  <span>Nombre: {plan.goal.name}</span>
                  <span>
                    Monto: <Money value={plan.goal.targetAmount} />
                  </span>
                  {plan.goal.targetDate && <span>Fecha: {plan.goal.targetDate}</span>}
                  {plan.goal.currentAmount !== undefined && (
                    <span>
                      Actual: <Money value={plan.goal.currentAmount} />
                    </span>
                  )}
                </div>
              </div>
            ) : null}
            {plan.monthlyPlan?.length ? (
              <div>
                <p className="text-sm font-semibold">Plan mensual</p>
                <div className="mt-2 space-y-2">
                  {plan.monthlyPlan.map((item, index) => (
                    <div
                      key={`${item.month}-${index}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-sm"
                    >
                      <span>{item.month}</span>
                      <span>
                        <Money value={item.amount} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {plan.adjustments?.length ? (
              <div>
                <p className="text-sm font-semibold">Ajustes sugeridos</p>
                <div className="mt-2 space-y-2 text-sm text-muted-foreground">
                  {plan.adjustments.map((item, index) => (
                    <div
                      key={`${item.category}-${index}`}
                      className="rounded-xl border border-border bg-card px-3 py-2"
                    >
                      <p className="font-medium text-foreground">{item.category}</p>
                      <p>{item.action}</p>
                      <p>
                        Impacto: <Money value={item.monthlyImpact} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {plan.alerts?.length ? (
              <div>
                <p className="text-sm font-semibold">Alertas</p>
                <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                  {plan.alerts.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {plan.checklist?.length ? (
              <div>
                <p className="text-sm font-semibold">Checklist</p>
                <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                  {plan.checklist.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {(plan.summary || plan.goal || plan.monthlyPlan || plan.adjustments) && (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    downloadFile("plan-ia.md", planMarkdown, "text/markdown")
                  }
                >
                  Exportar Markdown
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    downloadFile(
                      "plan-ia.json",
                      JSON.stringify(plan, null, 2),
                      "application/json"
                    )
                  }
                >
                  Exportar JSON
                </Button>
                <Button variant="outline" onClick={exportPDF}>
                  Exportar PDF
                </Button>
                {plan.goal && (
                  <Button
                    onClick={() => {
                      if (!plan.goal) return;
                      addGoal({
                        id: createId("goal"),
                        name: plan.goal.name,
                        targetAmount: plan.goal.targetAmount,
                        currentAmount: plan.goal.currentAmount ?? 0,
                        targetDate:
                          plan.goal.targetDate ??
                          new Date().toISOString().slice(0, 10),
                        createdAt: new Date().toISOString()
                      });
                      toast.success("Meta creada desde el plan");
                    }}
                  >
                    Guardar como meta
                  </Button>
                )}
              </div>
            )}

            {plan.actions?.length ? (
              <div className="space-y-3">
                <p className="text-sm font-semibold">Acciones sugeridas</p>
                {plan.actions.map((action, index) => (
                  <ActionCard
                    key={`${action.type}-${index}`}
                    action={action}
                    categories={categories}
                    values={actionInputs[index] ?? {}}
                    onChange={(values) =>
                      setActionInputs((prev) => ({ ...prev, [index]: values }))
                    }
                    onApply={(values) => {
                      handleApplyAction(action, values);
                    }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
        {reply && (
          <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm whitespace-pre-line">
            {reply}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ActionCard({
  action,
  categories,
  values,
  onChange,
  onApply
}: {
  action: AIAction;
  categories: { id: string; name: string }[];
  values: Record<string, any>;
  onChange: (values: Record<string, any>) => void;
  onApply: (values: Record<string, any>) => void;
}) {
  const update = (patch: Record<string, any>) => {
    onChange({ ...values, ...patch });
  };

  if (action.type === "add_transaction") {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 text-sm space-y-3">
        <p className="font-semibold">Agregar transaccion</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Tipo</p>
            <Select
              value={values.transactionType ?? action.data.transactionType}
              onChange={(event) => update({ transactionType: event.target.value })}
            >
              <option value="income">Ingreso</option>
              <option value="expense">Gasto</option>
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Monto</p>
            <Input
              type="number"
              value={values.amount ?? action.data.amount}
              onChange={(event) => update({ amount: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Fecha</p>
            <Input
              type="date"
              value={values.date ?? ""}
              onChange={(event) => update({ date: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Categoria</p>
            <Select
              value={values.categoryId ?? ""}
              onChange={(event) => update({ categoryId: event.target.value })}
            >
              <option value="">Selecciona</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Metodo</p>
            <Select
              value={values.method ?? "card"}
              onChange={(event) => update({ method: event.target.value })}
            >
              <option value="cash">Efectivo</option>
              <option value="card">Tarjeta</option>
              <option value="transfer">Transferencia</option>
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Nota</p>
            <Input
              value={values.note ?? ""}
              onChange={(event) => update({ note: event.target.value })}
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={values.recurring ?? false}
              onChange={(event) => update({ recurring: event.target.checked })}
            />
            Recurrente
          </label>
          <Button onClick={() => onApply(values)}>Aplicar</Button>
        </div>
      </div>
    );
  }

  if (action.type === "set_budget") {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 text-sm space-y-3">
        <p className="font-semibold">Configurar presupuesto</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Categoria</p>
            <Select
              value={values.categoryId ?? ""}
              onChange={(event) => update({ categoryId: event.target.value })}
            >
              <option value="">Selecciona</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Limite mensual</p>
            <Input
              type="number"
              value={values.monthlyLimit ?? action.data.monthlyLimit}
              onChange={(event) => update({ monthlyLimit: event.target.value })}
            />
          </div>
        </div>
        <Button onClick={() => onApply(values)}>Aplicar</Button>
      </div>
    );
  }

  if (action.type === "create_goal") {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 text-sm space-y-3">
        <p className="font-semibold">Crear meta</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <p className="mb-1 text-xs text-muted-foreground">Nombre</p>
            <Input
              value={values.name ?? action.data.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Monto objetivo</p>
            <Input
              type="number"
              value={values.targetAmount ?? action.data.targetAmount}
              onChange={(event) => update({ targetAmount: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Monto actual</p>
            <Input
              type="number"
              value={values.currentAmount ?? 0}
              onChange={(event) => update({ currentAmount: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Fecha objetivo</p>
            <Input
              type="date"
              value={values.targetDate ?? ""}
              onChange={(event) => update({ targetDate: event.target.value })}
            />
          </div>
        </div>
        <Button onClick={() => onApply(values)}>Aplicar</Button>
      </div>
    );
  }

  if (action.type === "create_category") {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 text-sm space-y-3">
        <p className="font-semibold">Crear categoria</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <p className="mb-1 text-xs text-muted-foreground">Nombre</p>
            <Input
              value={values.name ?? action.data.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Icono</p>
            <Input
              value={values.icon ?? "wallet"}
              onChange={(event) => update({ icon: event.target.value })}
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-muted-foreground">Color</p>
            <Input
              value={values.colorKey ?? "slate"}
              onChange={(event) => update({ colorKey: event.target.value })}
            />
          </div>
        </div>
        <Button onClick={() => onApply(values)}>Aplicar</Button>
      </div>
    );
  }

  return null;
}
