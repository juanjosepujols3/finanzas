import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAISettings, getAIConfig, upsertAISettings } from "@/lib/ai/settings";

const payloadSchema = z.object({
  apiKey: z.string().min(10),
  model: z.string().min(2)
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const config = await getAIConfig();
  if (!config) {
    return NextResponse.json({
      provider: "openai",
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      keyMasked: ""
    });
  }

  return NextResponse.json({
    provider: config.provider,
    model: config.model,
    keyMasked: config.keyMasked
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  try {
    await upsertAISettings({
      apiKey: parsed.data.apiKey,
      model: parsed.data.model
    });
    const settings = await getAISettings();
    return NextResponse.json({
      provider: settings?.provider ?? "openai",
      model: settings?.model ?? parsed.data.model,
      keyMasked: settings?.apiKeyLast4 ? `****${settings.apiKeyLast4}` : ""
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "ai_settings_error",
        message: error instanceof Error ? error.message : "unknown"
      },
      { status: 500 }
    );
  }
}
