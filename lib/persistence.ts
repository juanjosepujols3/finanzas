import type { FinanceState } from "@/types";

export function extractFinanceState(state: any): FinanceState {
  return {
    categories: state.categories,
    transactions: state.transactions,
    budgets: state.budgets,
    goals: state.goals,
    settings: state.settings,
    schemaVersion: state.schemaVersion ?? 1
  };
}
