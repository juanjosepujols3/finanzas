import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateAIResponse } from "@/lib/ai/client";
import { getAIConfig } from "@/lib/ai/settings";
import { aiPlanSchema } from "@/lib/ai/plan-schema";

const requestSchema = z.object({
  prompt: z.string().min(3).max(1000),
  context: z.unknown().optional()
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  try {
    const config = await getAIConfig();
    if (!config) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 400 });
    }
    const reply = await generateAIResponse({
      provider: config.provider,
      prompt: parsed.data.prompt,
      context: parsed.data.context,
      apiKey: config.apiKey,
      model: config.model
    });
    let structured = null;
    try {
      const json = JSON.parse(reply);
      const parsedPlan = aiPlanSchema.safeParse(json);
      if (parsedPlan.success) {
        structured = parsedPlan.data;
      }
    } catch (error) {
      structured = null;
    }

    if (structured) {
      return NextResponse.json({ format: "structured", data: structured });
    }

    return NextResponse.json({ format: "text", reply });
  } catch (error) {
    return NextResponse.json(
      {
        error: "ai_error",
        message: error instanceof Error ? error.message : "unknown"
      },
      { status: 500 }
    );
  }
}
