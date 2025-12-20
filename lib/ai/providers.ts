import { z } from "zod";

export type AIProvider = "openai" | "claude" | "gemini";

const providerSchema = z.enum(["openai", "claude", "gemini"]);

export function parseProvider(value?: string): AIProvider | undefined {
  if (!value) return undefined;
  const parsed = providerSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

export function availableProviders() {
  const providers: AIProvider[] = [];
  if (process.env.OPENAI_API_KEY) providers.push("openai");
  if (process.env.ANTHROPIC_API_KEY) providers.push("claude");
  if (process.env.GEMINI_API_KEY) providers.push("gemini");
  return providers;
}

export function resolveProvider(requested?: AIProvider): AIProvider {
  if (requested) {
    if (!availableProviders().includes(requested)) {
      throw new Error("provider_not_configured");
    }
    return requested;
  }
  const envProvider = parseProvider(process.env.AI_PROVIDER);
  if (envProvider && availableProviders().includes(envProvider)) {
    return envProvider;
  }
  const fallback = availableProviders()[0];
  if (!fallback) {
    throw new Error("no_provider_available");
  }
  return fallback;
}
