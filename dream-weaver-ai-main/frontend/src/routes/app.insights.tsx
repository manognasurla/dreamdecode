import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb, Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/app/insights")({
  head: () => ({ meta: [{ title: "AI Insights — DreamDecode AI" }] }),
  component: Insights,
});

const tones: Record<string, string> = {
  primary: "from-purple-500/20 to-indigo-500/10 border-primary/30",
  accent: "from-blue-500/20 to-cyan-500/10 border-accent/30",
  destructive: "from-rose-500/20 to-orange-500/10 border-destructive/30",
  muted: "from-muted/40 to-transparent border-border/40",
};

function Insights() {
  const [insightsList, setInsightsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const email = user.email;

      fetch(`http://127.0.0.1:5000/insights/${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => {
          setInsightsList(data || []);
        })
        .catch((err) => console.error("Error loading insights:", err))
        .finally(() => setLoading(false));
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Generating personalized insights…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">AI Insights</h1>
        <p className="mt-1 text-sm text-muted-foreground">Personalized intelligence drawn from your entire dream history.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {insightsList.map((i, idx) => (
          <Card key={idx} className={`card-shadow relative overflow-hidden border bg-gradient-to-br p-6 ${tones[i.tone || "primary"]}`}>
            <div className="absolute right-4 top-4 opacity-10">
              <Sparkles className="h-16 w-16" />
            </div>
            <Badge variant="outline" className="border-border/60 bg-background/40 text-[10px]">AI-GENERATED</Badge>
            <div className="mt-3 flex items-start gap-3">
              <Lightbulb className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-display text-base font-semibold leading-snug">{i.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{i.body}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
export default Insights;
