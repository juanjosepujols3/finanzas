import type { Budget, Category, Goal, Transaction } from "@/types";

const today = new Date();

const categories: Category[] = [
  { id: "cat-food", name: "Comida", icon: "utensils", colorKey: "emerald" },
  { id: "cat-rent", name: "Renta", icon: "home", colorKey: "amber" },
  { id: "cat-transport", name: "Transporte", icon: "bus", colorKey: "sky" },
  { id: "cat-health", name: "Salud", icon: "heart-pulse", colorKey: "rose" },
  { id: "cat-fun", name: "Ocio", icon: "sparkles", colorKey: "violet" },
  { id: "cat-income", name: "Ingresos", icon: "wallet", colorKey: "lime" }
];

const transactions: Transaction[] = Array.from({ length: 16 }).map((_, index) => {
  const isIncome = index % 5 === 0;
  const date = new Date(today);
  date.setDate(today.getDate() - index * 2);
  const categoryId = isIncome ? "cat-income" : categories[(index % 5) + 0].id;
  return {
    id: `tx-${index + 1}`,
    type: isIncome ? "income" : "expense",
    amount: isIncome ? 42000 + index * 500 : 800 + index * 250,
    date: date.toISOString().slice(0, 10),
    categoryId,
    note: isIncome ? "Pago mensual" : "Compra rapida",
    method: isIncome ? "transfer" : index % 2 === 0 ? "card" : "cash",
    recurring: isIncome,
    createdAt: date.toISOString()
  };
});

const budgets: Budget[] = [
  { id: "budget-food", categoryId: "cat-food", monthlyLimit: 12000 },
  { id: "budget-transport", categoryId: "cat-transport", monthlyLimit: 6500 },
  { id: "budget-fun", categoryId: "cat-fun", monthlyLimit: 5000 }
];

const goals: Goal[] = [
  {
    id: "goal-1",
    name: "Fondo de emergencia",
    targetAmount: 150000,
    currentAmount: 52000,
    targetDate: new Date(today.getFullYear(), today.getMonth() + 10, 1)
      .toISOString()
      .slice(0, 10),
    createdAt: today.toISOString()
  },
  {
    id: "goal-2",
    name: "Viaje familiar",
    targetAmount: 80000,
    currentAmount: 24000,
    targetDate: new Date(today.getFullYear(), today.getMonth() + 6, 1)
      .toISOString()
      .slice(0, 10),
    createdAt: today.toISOString()
  }
];

export function seedData() {
  return { categories, transactions, budgets, goals };
}
