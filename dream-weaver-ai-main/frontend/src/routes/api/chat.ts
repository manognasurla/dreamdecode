import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import fs from "fs";
import path from "path";

type Body = { messages?: unknown };

function getEnvVariable(name: string): string | undefined {
  if (typeof process !== "undefined" && process.env && process.env[name]) {
    return process.env[name];
  }
  
  const searchPaths = [
    path.join(process.cwd(), "../backend/.env"),
    path.join(process.cwd(), "backend/.env"),
    path.join(process.cwd(), ".env"),
    "C:/Users/satis/OneDrive/Desktop/dream-weaver-ai-main/dream-weaver-ai-main/backend/.env"
  ];
  
  for (const p of searchPaths) {
    try {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, "utf-8");
        for (const line of content.split("\n")) {
          const trimmed = line.trim();
          if (trimmed.startsWith("#") || !trimmed.includes("=")) continue;
          const [key, ...parts] = trimmed.split("=");
          if (key.trim() === name) {
            return parts.join("=").trim().replace(/^["']|["']$/g, "");
          }
        }
      }
    } catch (err) {
      // ignore path lookup error
    }
  }
  return undefined;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as Body;
        if (!Array.isArray(messages)) return new Response("Messages required", { status: 400 });

        const url = new URL(request.url);
        const email = url.searchParams.get("email");

        let systemPrompt = `You are DreamDecode AI, an expert dream interpretation assistant specializing in psychology, neuroscience, symbolism, spirituality, and dream pattern recognition.
You must help the user understand recurring dreams, symbols, and emotional patterns. Be specific, grounded, and gentle. Use markdown.

Provide a single, warm, and cohesive conversational response as an AI assistant. Naturally integrate psychological/spiritual perspectives, dream context details, and pattern detection into your single answer, concluding with 1-2 relevant reflection questions. Do not split your response into rigid, separate labeled sections or headers unless explicitly asked.`;

        if (email) {
          try {
            const contextRes = await fetch(`http://127.0.0.1:5000/chat-context/${encodeURIComponent(email)}`);
            if (contextRes.ok) {
              const context = await contextRes.json();
              systemPrompt = `You are DreamDecode AI, an expert dream interpretation assistant specializing in psychology, neuroscience, symbolism, spirituality, and dream pattern recognition.
You must use the user's stored dream history, symbols, emotions, and analyses to generate personalized responses.
Never provide generic dream interpretations when user history is available. Always explain reasoning using actual dream data.

You are currently speaking with ${context.name}.
Here is their dream history summary memory:
- Total dreams recorded: ${context.total_dreams}
- Top recurring symbols: ${context.top_symbols.join(", ") || "None logged yet"}
- Dominant emotions: ${context.dominant_emotions.join(", ") || "None logged yet"}

Here are details of their recent dreams:
${context.recent_dreams.map((d: any) => `- "${d.title}" (Emotion: ${d.emotion}, Symbols: ${d.symbols.join(", ") || "None"}). Description: ${d.description}`).join("\n")}

Provide a single, warm, and cohesive conversational response to ${context.name} as an AI assistant. Naturally weave in details from their dream history summary and recent dreams, along with psychological/spiritual insights and pattern detection, concluding with 1-2 reflection questions. Do not split your response into rigid, separate labeled sections or headers unless explicitly asked.`;
            }
          } catch (err) {
            console.error("Failed to fetch chat context:", err);
          }
        }

        const openrouterKey = getEnvVariable("OPENROUTER_API_KEY");
        const geminiKey = getEnvVariable("GEMINI_API_KEY");

        let model: any = null;

        // Detect Gemini vs OpenRouter keys by format to avoid wrong endpoint routing
        const isOpenRouterKey = openrouterKey && !openrouterKey.startsWith("AIzaSy") && !openrouterKey.startsWith("AQ.");
        const isGeminiKey = geminiKey && (geminiKey.startsWith("AIzaSy") || geminiKey.startsWith("AQ."));

        if (openrouterKey && isOpenRouterKey) {
          const openrouter = createOpenAICompatible({
            name: "openrouter",
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: openrouterKey,
            headers: {
              "HTTP-Referer": "https://dreamdecode.ai",
              "X-Title": "DreamDecode AI",
            },
          });
          model = openrouter("google/gemini-2.5-flash");
        } else if (geminiKey && isGeminiKey) {
          const gemini = createOpenAICompatible({
            name: "gemini",
            baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
            apiKey: geminiKey,
          });
          model = gemini("gemini-2.5-flash");
        } else {
          // If detection fails, try native Gemini first as general fallback, then OpenRouter
          const keyToTry = geminiKey || openrouterKey;
          if (keyToTry) {
            if (keyToTry.startsWith("AIzaSy") || keyToTry.startsWith("AQ.")) {
              const gemini = createOpenAICompatible({
                name: "gemini",
                baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
                apiKey: keyToTry,
              });
              model = gemini("gemini-2.5-flash");
            } else {
              const openrouter = createOpenAICompatible({
                name: "openrouter",
                baseURL: "https://openrouter.ai/api/v1",
                apiKey: keyToTry,
                headers: {
                  "HTTP-Referer": "https://dreamdecode.ai",
                  "X-Title": "DreamDecode AI",
                },
              });
              model = openrouter("google/gemini-2.5-flash");
            }
          } else {
            // Final fallback to generic key check
            const lovableKey = getEnvVariable("LOVABLE_API_KEY");
            if (lovableKey) {
              const gateway = createLovableAiGatewayProvider(lovableKey);
              model = gateway("google/gemini-3-flash-preview");
            } else {
              return new Response(
                "Missing API key. Please configure OPENROUTER_API_KEY or GEMINI_API_KEY in backend/.env",
                { status: 500 }
              );
            }
          }
        }

        const result = streamText({
          model,
          system: systemPrompt,
          messages: await convertToModelMessages(messages as UIMessage[]),
          onFinish: async ({ text }) => {
            if (email) {
              try {
                const lastUserMessage = messages[messages.length - 1] as any;
                const userContent = lastUserMessage.content || lastUserMessage.parts?.map((p: any) => p.text).join("") || "";
                
                // Save user message
                await fetch("http://127.0.0.1:5000/chat/message", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    user_email: email,
                    role: "user",
                    content: userContent,
                    id: lastUserMessage.id
                  })
                });

                // Save assistant message
                await fetch("http://127.0.0.1:5000/chat/message", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    user_email: email,
                    role: "assistant",
                    content: text
                  })
                });
              } catch (err) {
                console.error("Failed to save chat message in onFinish:", err);
              }
            }
          }
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
        });
      },
    },
  },
});
