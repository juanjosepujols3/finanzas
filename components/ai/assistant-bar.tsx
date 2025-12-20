"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFinanceStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { filterByMonth, getBudgetStatus, getCategoryTotals, sumByType } from "@/lib/analytics";
import { toast } from "sonner";
import type { AIPlan } from "@/lib/ai/plan-schema";
import { createId } from "@/lib/id";
import Money from "@/components/money";

export default function AssistantBar() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [plan, setPlan] = useState<AIPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [keyMasked, setKeyMasked] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");

  const { selectedMonth } = useUIStore();
  const { transactions, categories, budgets, goals, settings, addGoal } =
    useFinanceStore(
      (state) => ({
        transactions: state.transactions,
        categories: state.categories,
        budgets: state.budgets,
        goals: state.goals,
        settings: state.settings,
        addGoal: state.addGoal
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
        `## Resumen`,
        plan.summary,
        ``,
        `## Objetivo`,
        `- Nombre: ${plan.goal.name}`,
        `- Monto: ${plan.goal.targetAmount}`,
        plan.goal.targetDate ? `- Fecha: ${plan.goal.targetDate}` : null,
        plan.goal.currentAmount !== undefined
          ? `- Actual: ${plan.goal.currentAmount}`
          : null,
        ``,
        plan.monthlyPlan?.length ? `## Plan mensual` : null,
        plan.monthlyPlan?.map((item) => `- ${item.month}: ${item.amount}${item.note ? ` (${item.note})` : ""}`) ?? [],
        ``,
        plan.adjustments?.length ? `## Ajustes` : null,
        plan.adjustments?.map(
          (item) => `- ${item.category}: ${item.action} (impacto ${item.monthlyImpact})`
        ) ?? [],
        ``,
        plan.alerts?.length ? `## Alertas` : null,
        plan.alerts ?? [],
        ``,
        plan.checklist?.length ? `## Checklist` : null,
        plan.checklist ?? []
      ]
        .flat()
        .filter(Boolean)
        .join("\n")
    : "";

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
            <div>
              <p className="text-sm font-semibold">Resumen</p>
              <p className="text-sm text-muted-foreground">{plan.summary}</p>
            </div>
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
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => downloadFile("plan-ia.md", planMarkdown, "text/markdown")}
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
              <Button
                onClick={() => {
                  addGoal({
                    id: createId("goal"),
                    name: plan.goal.name,
                    targetAmount: plan.goal.targetAmount,
                    currentAmount: plan.goal.currentAmount ?? 0,
                    targetDate:
                      plan.goal.targetDate ?? new Date().toISOString().slice(0, 10),
                    createdAt: new Date().toISOString()
                  });
                  toast.success("Meta creada desde el plan");
                }}
              >
                Guardar como meta
              </Button>
            </div>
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
