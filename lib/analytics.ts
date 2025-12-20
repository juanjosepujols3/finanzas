import type { Budget, Category, Goal, Transaction } from "@/types";

export function filterByMonth(transactions: Transaction[], month: string) {
  return transactions.filter((tx) => tx.date.startsWith(month));
}

export function sumByType(transactions: Transaction[], type: "income" | "expense") {
  return transactions
    .filter((tx) => tx.type === type)
    .reduce((acc, tx) => acc + tx.amount, 0);
}

export function getCategoryTotals(
  transactions: Transaction[],
  categories: Category[]
) {
  return categories
    .map((category) => ({
      category,
      total: transactions
        .filter((tx) => tx.categoryId === category.id)
        .reduce((acc, tx) => acc + tx.amount, 0)
    }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function getBudgetStatus(
  budgets: Budget[],
  categoryTotals: ReturnType<typeof getCategoryTotals>
) {
  return budgets.map((budget) => {
    const total = categoryTotals.find(
      (item) => item.category.id === budget.categoryId
    )?.total;
    const spent = total ?? 0;
    const percent = budget.monthlyLimit
      ? Math.round((spent / budget.monthlyLimit) * 100)
      : 0;
    return { budget, spent, percent };
  });
}

export function getGoalProgress(goal: Goal) {
  const percent = Math.round((goal.currentAmount / goal.targetAmount) * 100);
  const targetDate = new Date(goal.targetDate);
  const startDate = new Date(goal.createdAt);
  const now = new Date();
  const monthsTotal =
    (targetDate.getFullYear() - startDate.getFullYear()) * 12 +
    (targetDate.getMonth() - startDate.getMonth());
  const monthsLeft =
    (targetDate.getFullYear() - now.getFullYear()) * 12 +
    (targetDate.getMonth() - now.getMonth());
  const remaining = goal.targetAmount - goal.currentAmount;
  const monthlyTarget = monthsLeft > 0 ? remaining / monthsLeft : remaining;
  const elapsedMonths = Math.max(monthsTotal - monthsLeft, 0);
  const expectedPercent =
    monthsTotal > 0 ? Math.round((elapsedMonths / monthsTotal) * 100) : 0;
  const onTrack = percent >= expectedPercent;
  return { percent, monthlyTarget, monthsLeft, expectedPercent, onTrack };
}
