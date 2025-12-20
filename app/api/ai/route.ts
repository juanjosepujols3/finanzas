import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateAIResponse } from "@/lib/ai/client";
import { parseProvider, resolveProvider } from "@/lib/ai/providers";

const requestSchema = z.object({
  prompt: z.string().min(3).max(1000),
  provider: z.string().optional(),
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
    const provider = resolveProvider(parseProvider(parsed.data.provider));
    const reply = await generateAIResponse({
      provider,
      prompt: parsed.data.prompt,
      context: parsed.data.context
    });
    return NextResponse.json({ reply, provider });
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
