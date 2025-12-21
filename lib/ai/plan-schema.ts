import { z } from "zod";

const transactionActionSchema = z.object({
  type: z.literal("add_transaction"),
  data: z.object({
    transactionType: z.enum(["income", "expense"]),
    amount: z.coerce.number().positive(),
    date: z.string().optional(),
    category: z.string().min(1),
    note: z.string().optional(),
    method: z.enum(["cash", "card", "transfer"]).optional(),
    recurring: z.boolean().optional()
  })
});

const budgetActionSchema = z.object({
  type: z.literal("set_budget"),
  data: z.object({
    category: z.string().min(1),
    monthlyLimit: z.coerce.number().positive()
  })
});

const goalActionSchema = z.object({
  type: z.literal("create_goal"),
  data: z.object({
    name: z.string().min(1),
    targetAmount: z.coerce.number().positive(),
    targetDate: z.string().optional(),
    currentAmount: z.coerce.number().optional()
  })
});

const categoryActionSchema = z.object({
  type: z.literal("create_category"),
  data: z.object({
    name: z.string().min(1),
    icon: z.string().optional(),
    colorKey: z.string().optional()
  })
});

export const aiActionSchema = z.discriminatedUnion("type", [
  transactionActionSchema,
  budgetActionSchema,
  goalActionSchema,
  categoryActionSchema
]);

export const aiPlanSchema = z.object({
  summary: z.string().optional(),
  goal: z
    .object({
      name: z.string().min(1),
      targetAmount: z.coerce.number().nonnegative(),
      targetDate: z.string().optional(),
      currentAmount: z.coerce.number().optional()
    })
    .optional(),
  monthlyPlan: z
    .array(
      z.object({
        month: z.string().min(1),
        amount: z.coerce.number().nonnegative(),
        note: z.string().optional()
      })
    )
    .optional(),
  adjustments: z
    .array(
      z.object({
        category: z.string().min(1),
        action: z.string().min(1),
        monthlyImpact: z.coerce.number()
      })
    )
    .optional(),
  alerts: z.array(z.string().min(1)).optional(),
  checklist: z.array(z.string().min(1)).optional(),
  assumptions: z.array(z.string().min(1)).optional(),
  actions: z.array(aiActionSchema).optional()
});

export type AIPlan = z.infer<typeof aiPlanSchema>;
export type AIAction = z.infer<typeof aiActionSchema>;
