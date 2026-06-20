import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/app/analyze")({
  head: () => ({ meta: [{ title: "Analyze Dream — DreamDecode AI" }] }),
  component: Analyze,
});

function Analyze() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState("");
  const [sleepQuality, setSleepQuality] = useState([7]);
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("dd_prefill");
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.title) setTitle(p.title);
      if (p.description) setDescription(p.description);
      if (p.mood) setMood(p.mood);
      if (typeof p.sleepQuality === "number") setSleepQuality([p.sleepQuality]);
      if (p.tags) setTags(Array.isArray(p.tags) ? p.tags.join(", ") : p.tags);
      sessionStorage.removeItem("dd_prefill");
    } catch {}
  }, []);


  async function onAnalyze(e: React.FormEvent) {
    e.preventDefault();

    if (description.trim().length < 10) {
      toast.error("Please describe your dream in more detail.");
      return;
    }

    setLoading(true);

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const tagsList = tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

      const dreamRes = await fetch("http://127.0.0.1:5000/dream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_email: user.email,
          title: title || "Untitled Dream",
          dream_text: description,
          mood: mood || "Reflective",
          sleep_quality: sleepQuality[0],
          tags: tagsList,
        }),
      });

      const dreamData = await dreamRes.json();
      if (!dreamData.success) {
        throw new Error(dreamData.message || "Failed to save dream");
      }

      const response = await fetch(
        "http://127.0.0.1:5000/analyze-dream",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_email: user.email,
            dream_id: dreamData.dream_id,
            dream_text: description,
            title: title || "Untitled Dream",
            mood: mood || "Reflective",
            sleep_quality: sleepQuality[0],
            tags: tagsList,
          }),
        }
      );

      const result = await response.json();

      sessionStorage.setItem(
        "dd_last_result",
        JSON.stringify({
          ...result,
          title: title || "Untitled Dream",
          description,
        })
      );

      navigate({ to: "/app/result" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Analyze a Dream</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Our 5 AI specialists will interpret it across multiple perspectives.
        </p>
      </div>

      <Card className="glass-strong card-shadow border-border/40 p-6 md:p-8">
        <form onSubmit={onAnalyze} className="space-y-6">
          <div>
            <Label htmlFor="t">Dream Title</Label>
            <Input id="t" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Flying above the city" className="mt-1.5 bg-background/40" />
          </div>

          <div>
            <Label htmlFor="d" className="flex items-center gap-2">
              Dream Description <Sparkles className="h-3 w-3 text-primary" />
            </Label>
            <Textarea
              id="d"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened in your dream. Include people, places, objects, feelings, anything you remember…"
              className="mt-1.5 min-h-44 resize-none bg-background/40"
              required
            />
            <div className="mt-1.5 text-xs text-muted-foreground">{description.length} characters</div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label>Mood Before Sleep</Label>
              <Select value={mood} onValueChange={setMood}>
                <SelectTrigger className="mt-1.5 bg-background/40"><SelectValue placeholder="Select mood" /></SelectTrigger>
                <SelectContent>
                  {["Calm", "Stressed", "Excited", "Sad", "Anxious", "Reflective", "Tired"].map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Sleep Quality: <span className="text-primary">{sleepQuality[0]}/10</span></Label>
              <Slider value={sleepQuality} onValueChange={setSleepQuality} min={1} max={10} step={1} className="mt-3.5" />
            </div>
          </div>

          <div>
            <Label htmlFor="tg">Tags <span className="text-xs text-muted-foreground">(comma-separated)</span></Label>
            <Input id="tg" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="flying, freedom, city" className="mt-1.5 bg-background/40" />
          </div>

          <Button type="submit" disabled={loading} size="lg" className="w-full gradient-primary text-primary-foreground glow">
            {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> AI is analyzing your dream…</>) : (<><Sparkles className="mr-2 h-4 w-4" /> Analyze My Dream</>)}
          </Button>
        </form>
      </Card>
    </div>
  );
}
