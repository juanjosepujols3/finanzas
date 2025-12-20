import { z } from "zod";

export const aiPlanSchema = z.object({
  summary: z.string().min(1),
  goal: z.object({
    name: z.string().min(1),
    targetAmount: z.coerce.number().nonnegative(),
    targetDate: z.string().optional(),
    currentAmount: z.coerce.number().optional()
  }),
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
        monthlyImpact: z.coerce.number().nonnegative()
      })
    )
    .optional(),
  alerts: z.array(z.string().min(1)).optional(),
  checklist: z.array(z.string().min(1)).optional(),
  assumptions: z.array(z.string().min(1)).optional()
});

export type AIPlan = z.infer<typeof aiPlanSchema>;
