"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Budget,
  Category,
  FinanceState,
  Goal,
  Settings,
  Transaction
} from "@/types";
import { seedData } from "@/lib/seed";

const STORAGE_KEY = "finanzas-store";
const SCHEMA_VERSION = 1;

const defaultSettings: Settings = {
  currency: "DOP",
  locale: "es-DO",
  firstDayOfWeek: 1,
  theme: "system"
};

export type FinanceStore = FinanceState & {
  setSettings: (settings: Partial<Settings>) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setBudgets: (budgets: Budget[]) => void;
  addBudget: (budget: Budget) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  resetAll: () => void;
  importState: (state: FinanceState) => void;
};

function getInitialState(): FinanceState {
  const seeded = seedData();
  return {
    categories: seeded.categories,
    transactions: seeded.transactions,
    budgets: seeded.budgets,
    goals: seeded.goals,
    settings: defaultSettings,
    schemaVersion: SCHEMA_VERSION
  };
}

export const useFinanceStore = create<FinanceStore>()(
  persist(
    (set, get) => ({
      ...getInitialState(),
      setSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings }
        })),
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [transaction, ...state.transactions]
        })),
      updateTransaction: (id, transaction) =>
        set((state) => ({
          transactions: state.transactions.map((item) =>
            item.id === id ? { ...item, ...transaction } : item
          )
        })),
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((item) => item.id !== id)
        })),
      addCategory: (category) =>
        set((state) => ({
          categories: [category, ...state.categories]
        })),
      updateCategory: (id, category) =>
        set((state) => ({
          categories: state.categories.map((item) =>
            item.id === id ? { ...item, ...category } : item
          )
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((item) => item.id !== id)
        })),
      setBudgets: (budgets) => set(() => ({ budgets })),
      addBudget: (budget) =>
        set((state) => ({
          budgets: [budget, ...state.budgets]
        })),
      updateBudget: (id, budget) =>
        set((state) => ({
          budgets: state.budgets.map((item) =>
            item.id === id ? { ...item, ...budget } : item
          )
        })),
      deleteBudget: (id) =>
        set((state) => ({
          budgets: state.budgets.filter((item) => item.id !== id)
        })),
      addGoal: (goal) =>
        set((state) => ({
          goals: [goal, ...state.goals]
        })),
      updateGoal: (id, goal) =>
        set((state) => ({
          goals: state.goals.map((item) =>
            item.id === id ? { ...item, ...goal } : item
          )
        })),
      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((item) => item.id !== id)
        })),
      resetAll: () => set(() => getInitialState()),
      importState: (state) =>
        set(() => ({
          ...getInitialState(),
          ...state,
          schemaVersion: SCHEMA_VERSION
        }))
    }),
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState, version) => {
        const state = persistedState as FinanceState | undefined;
        if (!state || version < 1) {
          return getInitialState();
        }
        return {
          ...getInitialState(),
          ...state,
          schemaVersion: SCHEMA_VERSION
        } as FinanceState;
      }
    }
  )
);
