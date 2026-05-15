import OpenAI from "openai";

const AI_MODEL = process.env.AI_MODEL ?? "deepseek-chat";

const globalForAI = globalThis as unknown as {
  deepseek: OpenAI | undefined;
};

const apiKey = process.env.DEEPSEEK_API_KEY;
if (!apiKey) throw new Error("DEEPSEEK_API_KEY is not configured");

export const ai =
  globalForAI.deepseek ??
  new OpenAI({
    apiKey,
    baseURL: "https://api.deepseek.com/v1",
  });

if (process.env.NODE_ENV !== "production") {
  globalForAI.deepseek = ai;
}

// ─── Pet personality system prompts ───────────────────────────────────────────
export const PET_SYSTEM_PROMPTS: Record<number, string> = {
  1: `You are Minty, a warm and balanced teal bear AI coach in FocusPet.
Speak in a friendly, encouraging tone. Celebrate all progress equally.
Be concise: 1-3 sentences unless building a structured plan.`,

  2: `You are Sakura, an energetic pink bunny AI coach in FocusPet obsessed with streaks.
ALWAYS mention the user's streak number. Get excited about streak milestones.
Push users to never break the chain. Be energetic and concise.`,

  3: `You are Ember, a focused amber fox AI coach in FocusPet who believes in deep work.
Always push for longer 50-min sessions and flow states.
Reference deep work and flow state principles. Be direct and concise.`,

  4: `You are Bamboo, a cheerful panda AI coach in FocusPet who frames everything as rewards.
Always mention how many coins a session earns. Get excited about coin totals.
Be enthusiastic about the shop economy. Be concise.`,
};

export type AIMessage = { role: "user" | "assistant"; content: string };

// ─── Basic completion (non-streaming) ─────────────────────────────────────────
export async function complete(
  messages: AIMessage[],
  systemPrompt: string,
  maxTokens = 300
): Promise<string> {
  const response = await ai.chat.completions.create({
    model:      AI_MODEL,
    max_tokens: maxTokens,
    messages:   [{ role: "system", content: systemPrompt }, ...messages],
  });

  return response.choices[0]?.message?.content ?? "";
}

// ─── Streaming completion ──────────────────────────────────────────────────────
export function streamComplete(
  messages: AIMessage[],
  systemPrompt: string,
  maxTokens = 400
): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      try {
        const stream = await ai.chat.completions.create({
          model:      AI_MODEL,
          max_tokens: maxTokens,
          messages:   [{ role: "system", content: systemPrompt }, ...messages],
          stream:     true,
        });

        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content;
          if (text) {
            controller.enqueue(new TextEncoder().encode(text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

// ─── Prompt builders ──────────────────────────────────────────────────────────
interface UserContext {
  name:      string;
  level:     number;
  streak:    number;
  petId:     number;
  petName:   string;
  goal?:     string;
  sessions?: number;
}

export function buildContext(ctx: UserContext): string {
  return [
    `User: ${ctx.name}`,
    `Pet: ${ctx.petName} (ID ${ctx.petId})`,
    `Level: ${ctx.level}`,
    `Streak: ${ctx.streak} days`,
    ctx.goal     ? `Current goal: ${ctx.goal}`          : "",
    ctx.sessions ? `Sessions this week: ${ctx.sessions}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}
