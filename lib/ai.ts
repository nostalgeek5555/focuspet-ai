// lib/ai.ts
// Anthropic AI client — singleton + helpers
// Replace "claude-haiku-4-5-20251001" with "claude-opus-4-6" for higher quality

import Anthropic from "@anthropic-ai/sdk";

// ─── AI Model configuration ───────────────────────────────────────────────────
const AI_MODEL = process.env.AI_MODEL ?? "claude-haiku-4-5-20251001";

// ─── Singleton ────────────────────────────────────────────────────────────────
const globalForAI = globalThis as unknown as {
  anthropic: Anthropic | undefined;
};

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured");

export const ai =
  globalForAI.anthropic ??
  new Anthropic({
    apiKey,
  });

if (process.env.NODE_ENV !== "production") {
  globalForAI.anthropic = ai;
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
  const response = await ai.messages.create({
    model:      AI_MODEL,
    max_tokens: maxTokens,
    system:     systemPrompt,
    messages,
  });

  const block = response.content[0];
  if (block.type !== "text") return "";
  return block.text;
}

// ─── Streaming completion ──────────────────────────────────────────────────────
// Returns a ReadableStream for streaming UI responses
export function streamComplete(
  messages: AIMessage[],
  systemPrompt: string,
  maxTokens = 400
): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      try {
        const stream = ai.messages.stream({
          model:      AI_MODEL,
          max_tokens: maxTokens,
          system:     systemPrompt,
          messages,
        });

        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(
              new TextEncoder().encode(event.delta.text)
            );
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
