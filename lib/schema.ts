import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().positive(),
  date: z.string().min(1),
  categoryId: z.string().min(1),
  note: z.string().optional(),
  method: z.enum(["cash", "card", "transfer"]),
  recurring: z.boolean().optional()
});

export const budgetSchema = z.object({
  categoryId: z.string().min(1),
  monthlyLimit: z.coerce.number().positive()
});

export const goalSchema = z.object({
  name: z.string().min(2),
  targetAmount: z.coerce.number().positive(),
  targetDate: z.string().min(1),
  currentAmount: z.coerce.number().nonnegative()
});

export const categorySchema = z.object({
  name: z.string().min(2),
  icon: z.string().min(2),
  colorKey: z.string().min(2)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});
