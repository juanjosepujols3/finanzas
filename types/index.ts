export type Currency = "DOP" | "USD";
export type Locale = "es-DO";

export type Category = {
  id: string;
  name: string;
  icon: string;
  colorKey: string;
};

export type TransactionType = "income" | "expense";
export type TransactionMethod = "cash" | "card" | "transfer";

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  categoryId: string;
  note?: string;
  method: TransactionMethod;
  recurring?: boolean;
  createdAt: string;
};

export type Budget = {
  id: string;
  categoryId: string;
  monthlyLimit: number;
};

export type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: string;
  currentAmount: number;
  createdAt: string;
};

export type Settings = {
  currency: Currency;
  locale: Locale;
  firstDayOfWeek: 0 | 1;
  theme: "light" | "dark" | "system";
};

export type FinanceState = {
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  settings: Settings;
  schemaVersion: number;
};
