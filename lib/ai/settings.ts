import { prisma } from "@/lib/prisma";
import { decryptValue, encryptValue, maskKey } from "@/lib/ai/crypto";

const SETTINGS_ID = 1;

export async function getAISettings() {
  return prisma.aISettings.findUnique({ where: { id: SETTINGS_ID } });
}

export async function upsertAISettings({
  apiKey,
  model
}: {
  apiKey: string;
  model: string;
}) {
  const encrypted = encryptValue(apiKey);
  const last4 = apiKey.slice(-4);
  return prisma.aISettings.upsert({
    where: { id: SETTINGS_ID },
    update: {
      provider: "openai",
      apiKeyEncrypted: encrypted,
      apiKeyLast4: last4,
      model
    },
    create: {
      id: SETTINGS_ID,
      provider: "openai",
      apiKeyEncrypted: encrypted,
      apiKeyLast4: last4,
      model
    }
  });
}

export async function getAIConfig() {
  const settings = await getAISettings();
  if (settings) {
    return {
      provider: "openai" as const,
      apiKey: decryptValue(settings.apiKeyEncrypted),
      model: settings.model,
      keyMasked: maskKey(settings.apiKeyLast4)
    };
  }

  if (process.env.OPENAI_API_KEY) {
    return {
      provider: "openai" as const,
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      keyMasked: maskKey(process.env.OPENAI_API_KEY.slice(-4))
    };
  }

  return null;
}
