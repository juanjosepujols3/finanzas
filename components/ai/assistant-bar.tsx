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

export default function AssistantBar() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [keyMasked, setKeyMasked] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");

  const { selectedMonth } = useUIStore();
  const { transactions, categories, budgets, goals, settings } = useFinanceStore(
    (state) => ({
      transactions: state.transactions,
      categories: state.categories,
      budgets: state.budgets,
      goals: state.goals,
      settings: state.settings
    })
  );

  const context = useMemo(() => {
    const monthTransactions = filterByMonth(transactions, selectedMonth);
    const totalIncome = sumByType(monthTransactions, "income");
    const totalExpense = sumByType(monthTransactions, "expense");
    const balance = totalIncome - totalExpense;
    const topCategories = getCategoryTotals(
      monthTransactions.filter((tx) => tx.type === "expense"),
      categories
    )
      .slice(0, 6)
      .map((item) => ({
        name: item.category.name,
        total: item.total
      }));
    const budgetStatus = getBudgetStatus(budgets, getCategoryTotals(monthTransactions, categories)).map(
      (item) => ({
        categoryId: item.budget.categoryId,
        limit: item.budget.monthlyLimit,
        spent: item.spent,
        percent: item.percent
      })
    );
    return {
      month: selectedMonth,
      currency: settings.currency,
      locale: settings.locale,
      totals: {
        income: totalIncome,
        expense: totalExpense,
        balance
      },
      topCategories,
      budgets: budgetStatus,
      goals: goals.map((goal) => ({
        name: goal.name,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        targetDate: goal.targetDate
      }))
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
    setLoading(true);
    setReply("");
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
      setReply(data.reply ?? "Sin respuesta");
    } catch (error) {
      toast.error("No se pudo generar la respuesta");
    } finally {
      setLoading(false);
    }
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
        {reply && (
          <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm whitespace-pre-line">
            {reply}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
