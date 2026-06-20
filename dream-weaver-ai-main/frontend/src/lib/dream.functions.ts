import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const InputSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(10),
  mood: z.string().optional(),
  sleepQuality: z.number().optional(),
  tags: z.array(z.string()).optional(),
});

const ResultSchema = z.object({
  summary: z.string(),
  emotions: z.object({
    fear: z.number(),
    joy: z.number(),
    anxiety: z.number(),
    sadness: z.number(),
    curiosity: z.number(),
    confidence: z.number(),
  }),
  symbols: z.array(z.string()),
  psychology: z.string(),
  neuroscience: z.string(),
  spiritual: z.string(),
  mentalHealth: z.object({
    summary: z.string(),
    stressLevel: z.number(),
    moodIndicator: z.string(),
    riskFlags: z.array(z.string()),
    recommendations: z.array(z.string()),
    disclaimer: z.string(),
  }),
  reflectionQuestions: z.array(z.string()),
  suggestedActions: z.array(z.string()),
  intensity: z.number(),
  confidenceLevel: z.number(),
  dominantEmotion: z.string(),
});

export type DreamAnalysis = z.infer<typeof ResultSchema>;

export const analyzeDream = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-3-flash-preview");

    const prompt = `You are DreamDecode AI, an expert dream analyst combining psychology, neuroscience, symbolism, emotional intelligence, and spiritual perspectives.

Analyze this dream:
Title: ${data.title}
Description: ${data.description}
${data.mood ? `Mood before sleep: ${data.mood}` : ""}
${data.sleepQuality ? `Sleep quality (1-10): ${data.sleepQuality}` : ""}
${data.tags?.length ? `Tags: ${data.tags.join(", ")}` : ""}

Provide a thorough multi-perspective analysis. Be specific and grounded. Emotion scores 0-100 should sum approximately to 100-300 range (independent scores). Symbols should be 3-8 nouns extracted from the dream. Confidence level reflects AI certainty 0-100. Always clearly label spiritual content as symbolic and belief-based.

For the mentalHealth section: provide a brief, non-diagnostic reflection on what the dream may indicate about the dreamer's current emotional/mental wellbeing. stressLevel is 0-100. moodIndicator is one short label like "Uplifted", "Balanced", "Strained", "Anxious", "Low". riskFlags lists any concerning themes (e.g. "persistent fear", "isolation", "burnout signals") — empty array if none. recommendations are 3-5 gentle, practical self-care suggestions. disclaimer MUST clearly state this is educational reflection, not a medical or psychiatric diagnosis, and encourage seeking a professional if the user has concerns.`;

    const { experimental_output } = await generateText({
      model,
      experimental_output: Output.object({ schema: ResultSchema }),
      prompt,
    });

    return experimental_output;
  });
