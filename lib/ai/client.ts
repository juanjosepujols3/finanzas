import type { AIProvider } from "@/lib/ai/providers";

const SYSTEM_PROMPT =
  "Eres un asesor financiero personal. Responde en espanol claro, con pasos accionables y objetivos realistas. " +
  "No hagas promesas ni ofrezcas asesoramiento legal. Usa cifras cuando sea posible. " +
  "Responde SOLO en JSON valido y sin texto adicional.";

function buildUserPrompt(prompt: string, context: unknown) {
  const contextBlock = context ? JSON.stringify(context, null, 2) : "{}";
  return `Contexto del usuario (resumen):\n${contextBlock}\n\nSolicitud: ${prompt}\n\nDevuelve JSON con esta forma:\n{\n  \"summary\"?: string,\n  \"goal\"?: { \"name\": string, \"targetAmount\": number, \"targetDate\"?: string, \"currentAmount\"?: number },\n  \"monthlyPlan\"?: [{ \"month\": string, \"amount\": number, \"note\"?: string }],\n  \"adjustments\"?: [{ \"category\": string, \"action\": string, \"monthlyImpact\": number }],\n  \"alerts\"?: string[],\n  \"checklist\"?: string[],\n  \"assumptions\"?: string[],\n  \"actions\"?: [\n    { \"type\": \"add_transaction\", \"data\": { \"transactionType\": \"income|expense\", \"amount\": number, \"date\"?: string, \"category\": string, \"note\"?: string, \"method\"?: \"cash|card|transfer\", \"recurring\"?: boolean } },\n    { \"type\": \"set_budget\", \"data\": { \"category\": string, \"monthlyLimit\": number } },\n    { \"type\": \"create_goal\", \"data\": { \"name\": string, \"targetAmount\": number, \"targetDate\"?: string, \"currentAmount\"?: number } },\n    { \"type\": \"create_category\", \"data\": { \"name\": string, \"icon\"?: string, \"colorKey\"?: string } }\n  ]\n}\n\nSi el usuario pide agregar/crear algo, incluye \"actions\". No incluyas markdown.`;
}

export async function generateAIResponse({
  provider,
  prompt,
  context,
  apiKey,
  model
}: {
  provider: AIProvider;
  prompt: string;
  context: unknown;
  apiKey?: string;
  model?: string;
}) {
  if (provider === "openai") {
    return openAIResponse(prompt, context, apiKey, model);
  }
  if (provider === "claude") {
    return claudeResponse(prompt, context, apiKey, model);
  }
  return geminiResponse(prompt, context, apiKey, model);
}

async function openAIResponse(
  prompt: string,
  context: unknown,
  apiKey?: string,
  modelOverride?: string
) {
  const key = apiKey ?? process.env.OPENAI_API_KEY;
  if (!key) throw new Error("openai_not_configured");
  const model = modelOverride ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 700,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(prompt, context) }
      ]
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`openai_error:${text}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "Sin respuesta";
}

async function claudeResponse(
  prompt: string,
  context: unknown,
  apiKey?: string,
  modelOverride?: string
) {
  const key = apiKey ?? process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("claude_not_configured");
  const model = modelOverride ?? process.env.CLAUDE_MODEL ?? "claude-3-5-sonnet-20240620";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: 700,
      temperature: 0.3,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(prompt, context) }]
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`claude_error:${text}`);
  }
  const data = await res.json();
  const content = data.content?.[0]?.text;
  return content ?? "Sin respuesta";
}

async function geminiResponse(
  prompt: string,
  context: unknown,
  apiKey?: string,
  modelOverride?: string
) {
  const key = apiKey ?? process.env.GEMINI_API_KEY;
  if (!key) throw new Error("gemini_not_configured");
  const model = modelOverride ?? process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${SYSTEM_PROMPT}\n\n${buildUserPrompt(prompt, context)}` }]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 700
        }
      })
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`gemini_error:${text}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sin respuesta";
}
