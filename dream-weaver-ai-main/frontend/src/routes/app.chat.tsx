import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

export const Route = createFileRoute("/app/chat")({
  head: () => ({ meta: [{ title: "AI Dream Chat — DreamDecode AI" }] }),
  component: Chat,
});

const suggestions = [
  "Analyze my latest dream",
  "What patterns do you see?",
  "Most common symbol?",
  "Emotional trends?",
  "Spiritual insights?",
  "Weekly dream summary",
];

function Chat() {
  const [email, setEmail] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.email) {
          setEmail(user.email);
          fetch(`http://127.0.0.1:5000/chat/history/${encodeURIComponent(user.email)}`)
            .then(res => res.json())
            .then(data => {
              const formatted = data.map((msg: any) => ({
                id: msg.id,
                role: msg.role,
                content: msg.content,
                parts: [{ type: "text", text: msg.content }]
              }));
              setHistory(formatted);
            })
            .catch(err => console.error("Error loading chat history:", err))
            .finally(() => setLoadingHistory(false));
        } else {
          setLoadingHistory(false);
        }
      } catch (e) {
        console.error(e);
        setLoadingHistory(false);
      }
    } else {
      setLoadingHistory(false);
    }
  }, []);

  if (loadingHistory) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading chat history…</span>
      </div>
    );
  }

  return <ChatInterface email={email} initialMessages={history} />;
}

interface ChatInterfaceProps {
  email: string;
  initialMessages: any[];
}

function ChatInterface({ email, initialMessages }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: `/api/chat?email=${encodeURIComponent(email)}` }),
    initialMessages: initialMessages,
    onError: (err: any) => {
      console.error(err);
      toast.error(err.message || "Failed to generate reply. Make sure your API key is configured in backend/.env");
    }
  });
  
  const loading = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || loading) return;
    setInput("");
    await sendMessage({ text: t });
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-4xl flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">AI Dream Chat</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A conversational AI that knows your dream history.
        </p>
      </div>

      <Card className="glass-strong card-shadow flex flex-1 flex-col overflow-hidden border-border/40 p-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary glow">
                <Sparkles className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold">Ask me anything about your dreams</h3>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                I remember your dream history and can spot patterns, symbols, and emotional shifts.
              </p>
              <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="glass rounded-lg border border-border/40 px-4 py-3 text-left text-sm transition hover:border-primary/40 hover:bg-background/50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((m) => {
                const text = m.parts ? m.parts.map((p) => (p.type === "text" ? p.text : "")).join("") : m.content;
                const isUser = m.role === "user";
                return (
                  <div key={m.id} className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className={isUser ? "bg-secondary text-secondary-foreground text-xs" : "gradient-primary text-primary-foreground text-xs"}>
                        {isUser ? "You" : "AI"}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isUser ? "bg-primary/15 text-foreground" : "glass border border-border/40"}`}>
                      <div className="whitespace-pre-wrap">{text}</div>
                    </div>
                  </div>
                );
              })}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> AI is thinking…
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border/40 p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-end gap-2"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder="Ask about a dream, a recurring symbol, or a pattern…"
              className="min-h-12 resize-none border-border/60 bg-background/40"
              rows={1}
            />
            <Button type="submit" disabled={loading || !input.trim()} size="icon" className="h-10 w-10 shrink-0 gradient-primary text-primary-foreground">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

export default Chat;
