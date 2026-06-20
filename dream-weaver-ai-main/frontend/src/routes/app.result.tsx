import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Brain, Activity, Compass, Heart, Hash, Lightbulb, CheckCircle2, ArrowLeft, HeartPulse, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { DreamAnalysis } from "@/lib/dream.functions";

export const Route = createFileRoute("/app/result")({
  head: () => ({ meta: [{ title: "Dream Analysis — DreamDecode AI" }] }),
  component: Result,
});

type Stored = DreamAnalysis & { title: string; description: string };

const fallback: Stored = {
  title: "Flying Above the City",
  description: "I lifted off slowly and soared over a glowing neon city.",
  summary:
    "A vivid dream of ascent and freedom over an illuminated urban landscape, suggesting empowerment, ambition, and a desire for perspective above daily life.",
  emotions: { fear: 12, joy: 86, anxiety: 18, sadness: 4, curiosity: 64, confidence: 78 },
  symbols: ["Flying", "City", "Light", "Freedom", "Sky", "Control"],
  psychology:
    "Flying dreams classically represent feelings of liberation, mastery, and self-actualization. Jung viewed them as expressions of the psyche aspiring beyond ordinary constraint.",
  neuroscience:
    "The vestibular system can produce sensations of weightlessness during REM sleep when motor inhibition is incomplete. This often pairs with vivid visual cortex activation, producing the sense of unimpeded movement.",
  spiritual:
    "Symbolically (belief-based), flight is associated with ascension, divine perspective, and freedom from material constraint. Interpret as personal metaphor, not literal claim.",
  mentalHealth: {
    summary:
      "Indicators in this dream suggest a generally positive emotional state with elevated motivation and low distress markers.",
    stressLevel: 22,
    moodIndicator: "Uplifted",
    riskFlags: [],
    recommendations: [
      "Maintain consistent sleep and wake times.",
      "Channel motivated energy into one concrete goal this week.",
      "Practice 5 minutes of mindful breathing on waking.",
    ],
    disclaimer:
      "Educational reflection only. Not a medical or psychiatric diagnosis. Speak to a qualified professional if you have concerns.",
  },
  reflectionQuestions: [
    "What in waking life feels expansive right now?",
    "Where do you wish you had more perspective or control?",
    "Is there an ambition you've recently embraced?",
  ],
  suggestedActions: [
    "Journal about a recent moment of empowerment.",
    "Identify one area where you can take a bolder step this week.",
    "Notice when you feel most 'in flow' over the next few days.",
  ],
  intensity: 91,
  confidenceLevel: 92,
  dominantEmotion: "Joy",
};

function Result() {
  const [data, setData] = useState<Stored>(fallback);
  useEffect(() => {
    const raw = sessionStorage.getItem("dd_last_result");
    if (raw) try { setData({ ...fallback, ...JSON.parse(raw) }); } catch {}
  }, []);

  const e = data.emotions;
  const emotionList = [
    { name: "Joy", v: e.joy, c: "from-fuchsia-500 to-purple-500" },
    { name: "Confidence", v: e.confidence, c: "from-indigo-500 to-blue-500" },
    { name: "Curiosity", v: e.curiosity, c: "from-blue-500 to-cyan-500" },
    { name: "Anxiety", v: e.anxiety, c: "from-amber-500 to-orange-500" },
    { name: "Fear", v: e.fear, c: "from-rose-500 to-red-500" },
    { name: "Sadness", v: e.sadness, c: "from-sky-500 to-indigo-500" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
        <Link to="/app/analyze"><ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to analyzer</Link>
      </Button>

      {/* Header */}
      <Card className="glass-strong card-shadow border-border/40 p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1">
            <Badge className="glass mb-3 gap-1.5 border-border/60 text-xs">
              <Sparkles className="h-3 w-3 text-primary" /> AI Dream Report
            </Badge>
            <h1 className="font-display text-3xl font-semibold">{data.title}</h1>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground leading-relaxed">{data.summary}</p>
          </div>
          <div className="flex gap-3">
            <Stat label="Intensity" value={data.intensity} />
            <Stat label="Confidence" value={data.confidenceLevel} suffix="%" />
          </div>
        </div>
      </Card>

      {/* Emotions */}
      <Card className="glass card-shadow border-border/40 p-6">
        <SectionHeader icon={Heart} title="Emotional Analysis" subtitle={`Dominant emotion: ${data.dominantEmotion}`} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {emotionList.map((em) => (
            <div key={em.name} className="rounded-lg border border-border/40 bg-background/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{em.name}</span>
                <span className="font-display text-lg font-semibold">{em.v}</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className={`h-full rounded-full bg-gradient-to-r ${em.c}`} style={{ width: `${Math.min(100, em.v)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Symbols */}
      <Card className="glass card-shadow border-border/40 p-6">
        <SectionHeader icon={Hash} title="Symbol Detection" />
        <div className="mt-4 flex flex-wrap gap-2">
          {data.symbols.map((s) => (
            <Badge key={s} variant="outline" className="border-primary/30 bg-primary/10 px-3 py-1 text-primary">{s}</Badge>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <PerspectiveCard icon={Brain} title="Psychology Analysis" body={data.psychology} />
        <PerspectiveCard icon={Activity} title="Neuroscience Analysis" body={data.neuroscience} />
        <PerspectiveCard icon={Compass} title="Spiritual Interpretation" body={data.spiritual} muted />
        <Card className="glass card-shadow border-border/40 p-6">
          <SectionHeader icon={Lightbulb} title="Personal Reflection" />
          <ul className="mt-4 space-y-2.5">
            {data.reflectionQuestions.map((q) => (
              <li key={q} className="flex gap-2.5 text-sm">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span className="text-foreground/90">{q}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Mental Health */}
      <Card className="glass card-shadow border-border/40 p-6">
        <SectionHeader
          icon={HeartPulse}
          title="Mental Health Reflection"
          subtitle={`Mood indicator: ${data.mentalHealth.moodIndicator} · Stress ${data.mentalHealth.stressLevel}/100`}
        />
        <p className="mt-4 text-sm leading-relaxed text-foreground/85">{data.mentalHealth.summary}</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border/40 bg-background/30 p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Stress Level</span>
              <span className="font-display text-base text-foreground">{data.mentalHealth.stressLevel}/100</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500"
                style={{ width: `${Math.min(100, data.mentalHealth.stressLevel)}%` }}
              />
            </div>
          </div>
          <div className="rounded-lg border border-border/40 bg-background/30 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <ShieldAlert className="h-3.5 w-3.5" /> Risk Signals
            </div>
            {data.mentalHealth.riskFlags.length === 0 ? (
              <p className="text-sm text-emerald-400">No concerning signals detected.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {data.mentalHealth.riskFlags.map((f) => (
                  <Badge key={f} variant="outline" className="border-rose-500/40 bg-rose-500/10 text-rose-300 text-[10px]">
                    {f}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Wellbeing Recommendations
          </div>
          <ul className="space-y-2">
            {data.mentalHealth.recommendations.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-foreground/90">{r}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 rounded-lg border border-border/40 bg-muted/30 p-3 text-xs text-muted-foreground">
          {data.mentalHealth.disclaimer}
        </p>
      </Card>

      <Card className="glass card-shadow border-border/40 p-6">
        <SectionHeader icon={CheckCircle2} title="Suggested Actions" />
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {data.suggestedActions.map((a) => (
            <div key={a} className="rounded-lg border border-border/40 bg-background/30 p-4 text-sm">
              <CheckCircle2 className="mb-2 h-4 w-4 text-primary" />
              {a}
            </div>
          ))}
        </div>
      </Card>

      <Card className="glass card-shadow border-border/40 p-6">
        <SectionHeader icon={Activity} title="Dream Intensity" />
        <div className="mt-4">
          <div className="flex items-end justify-between">
            <div className="font-display text-5xl font-semibold gradient-text">{data.intensity}</div>
            <div className="text-xs text-muted-foreground">/ 100</div>
          </div>
          <Progress value={data.intensity} className="mt-4 h-2" />
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="glass rounded-lg border border-border/40 px-4 py-3 text-center">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-display text-2xl font-semibold gradient-text">{value}{suffix}</div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle }: { icon: typeof Heart; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}

function PerspectiveCard({ icon, title, body, muted }: { icon: typeof Brain; title: string; body: string; muted?: boolean }) {
  return (
    <Card className="glass card-shadow border-border/40 p-6">
      <SectionHeader icon={icon} title={title} subtitle={muted ? "Symbolic & belief-based" : undefined} />
      <p className="mt-4 text-sm leading-relaxed text-foreground/85">{body}</p>
    </Card>
  );
}
