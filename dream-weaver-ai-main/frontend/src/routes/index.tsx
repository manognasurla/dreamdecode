import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Sparkles,
  Brain,
  Activity,
  Hash,
  Heart,
  Compass,
  ArrowRight,
  Check,
  Play,
  Moon,
  PenLine,
  LineChart,
  MessageCircle,
  BookOpen,
  TrendingUp,
  ShieldCheck,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DreamDecode AI — Decode the Hidden Meaning Behind Your Dreams" },
      {
        name: "description",
        content:
          "AI-powered dream intelligence combining psychology, neuroscience, emotional analysis, symbolism, and spiritual perspectives.",
      },
    ],
  }),
  component: Landing,
});

const techCards = [
  { icon: Brain, name: "Psychology AI", desc: "Jungian and cognitive frameworks." },
  { icon: Activity, name: "Neuroscience AI", desc: "REM patterns and brain activity." },
  { icon: Hash, name: "Symbol Analysis AI", desc: "Detect & decode dream symbols." },
  { icon: Heart, name: "Emotional Intelligence AI", desc: "Map emotions to imagery." },
  { icon: Compass, name: "Spiritual Insight AI", desc: "Symbolic & belief-based meaning." },
];

const steps = [
  { icon: PenLine, title: "Describe Your Dream", desc: "Tell DreamDecode what you experienced — text or voice." },
  { icon: Brain, title: "AI Analyzes Symbols & Emotions", desc: "Five AI models work in parallel to interpret your dream." },
  { icon: LineChart, title: "Receive Multi-Perspective Insights", desc: "Psychological, scientific, symbolic, spiritual." },
  { icon: TrendingUp, title: "Track Patterns Over Time", desc: "Discover recurring themes and emotional shifts." },
];

const features = [
  { icon: Sparkles, name: "Dream Analysis", desc: "Deep multi-perspective interpretation." },
  { icon: Heart, name: "Emotion Detection", desc: "Quantify the emotional spectrum of every dream." },
  { icon: Hash, name: "Symbol Extraction", desc: "Identify archetypes & motifs automatically." },
  { icon: BookOpen, name: "Dream Journal", desc: "Beautiful, searchable, private journal." },
  { icon: MessageCircle, name: "AI Dream Chat", desc: "Talk to an AI that remembers your dreams." },
  { icon: TrendingUp, name: "Pattern Detection", desc: "Spot recurring symbols and emotional trends." },
  { icon: Lightbulb, name: "Personalized Insights", desc: "Insights tailored to your dream history." },
  { icon: LineChart, name: "Dream Analytics", desc: "Charts, intensity, sleep correlation." },
];

const testimonials = [
  { name: "Maya Chen", role: "Therapist", body: "DreamDecode bridges science and intuition in a way nothing else does. My clients love it." },
  { name: "Daniel Park", role: "Researcher", body: "The symbol detection alone is worth it. Tracking patterns across months reveals so much." },
  { name: "Rita Alves", role: "Designer", body: "Beautifully crafted product. It feels like a Calm app for the unconscious mind." },
];

import { Lightbulb } from "lucide-react";

function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 aurora-bg" />
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-50" />

      <Nav />

      {/* HERO */}
      <section className="relative px-4 pt-24 pb-20 md:pt-32 md:pb-32">
        <div className="mx-auto max-w-6xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="glass mb-6 gap-2 border-border/60 bg-background/40 text-xs font-medium">
              <Sparkles className="h-3 w-3 text-primary" />
              Powered by 5 AI perspectives
            </Badge>
            <h1 className="text-balance font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
              Decode the Hidden Meaning <br className="hidden md:block" />
              <span className="gradient-text">Behind Your Dreams</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
              AI-powered dream intelligence combining psychology, neuroscience, emotional analysis,
              symbolism, and spiritual perspectives.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="gradient-primary glow text-primary-foreground hover:opacity-95">
                <Link to="/app/analyze">
                  Analyze My Dream <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-border/60 bg-background/40">
                <Link to="/app">
                  <Play className="mr-1.5 h-4 w-4" /> Watch Demo
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Free to try • No credit card required
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto mt-16 max-w-5xl"
          >
            <DashboardMockup />
          </motion.div>
        </div>
      </section>

      {/* TRUSTED TECH */}
      <Section
        eyebrow="Trusted AI Technology"
        title="Five AI specialists. One dream report."
        subtitle="Each engine interprets your dream through a distinct expert lens."
      >
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {techCards.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="glass card-shadow h-full border-border/40 p-5 transition hover:border-primary/50 hover:bg-background/40">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
                  <c.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <h3 className="text-sm font-semibold">{c.name}</h3>
                <p className="mt-1.5 text-xs text-muted-foreground">{c.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section eyebrow="How It Works" title="From dream to insight in 4 steps">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Card key={s.title} className="glass card-shadow relative border-border/40 p-6">
              <div className="absolute right-5 top-5 text-5xl font-display font-bold text-primary/15">
                {String(i + 1).padStart(2, "0")}
              </div>
              <s.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* FEATURES */}
      <Section eyebrow="AI Features" title="Everything you need to understand your inner world">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card key={f.name} className="glass card-shadow border-border/40 p-5">
              <f.icon className="h-5 w-5 text-primary" />
              <h3 className="mt-3 text-sm font-semibold">{f.name}</h3>
              <p className="mt-1.5 text-xs text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* TESTIMONIALS */}
      <Section eyebrow="Loved by dreamers" title="What people are saying">
        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.name} className="glass card-shadow border-border/40 p-6">
              <Quote className="h-5 w-5 text-primary" />
              <p className="mt-4 text-sm leading-relaxed text-foreground/90">"{t.body}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full gradient-primary" />
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* PRICING */}
      <Section eyebrow="Pricing" title="Start free. Upgrade when you're hooked.">
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
          <Card className="glass card-shadow border-border/40 p-7">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Free</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-display font-semibold">$0</span>
              <span className="text-sm text-muted-foreground">/month</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Perfect to start exploring your dreams.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {["5 dream analyses / month", "Basic AI insights", "Dream journal", "Symbol library access"].map((f) => (
                <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-primary" />{f}</li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-7 w-full border-border/60">
              <Link to="/auth/register">Get started free</Link>
            </Button>
          </Card>
          <Card className="glass-strong card-shadow relative border-primary/40 p-7 glow">
            <Badge className="absolute -top-3 right-6 gradient-primary text-primary-foreground">Most Popular</Badge>
            <div className="text-xs font-medium uppercase tracking-wider text-primary">Premium</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-display font-semibold">$12</span>
              <span className="text-sm text-muted-foreground">/month</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">For serious dream explorers.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "Unlimited dream analyses",
                "All 5 AI perspectives",
                "AI Dream Chat",
                "Advanced analytics & reports",
                "Pattern detection",
                "Priority support",
              ].map((f) => (
                <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-primary" />{f}</li>
              ))}
            </ul>
            <Button asChild className="mt-7 w-full gradient-primary text-primary-foreground">
              <Link to="/auth/register">Start 7-day free trial</Link>
            </Button>
          </Card>
        </div>
      </Section>

      {/* FAQ */}
      <Section eyebrow="FAQ" title="Frequently asked questions">
        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="space-y-3">
            {[
              { q: "How does DreamDecode AI work?", a: "We combine five specialized AI engines (psychological, neuroscientific, symbolic, emotional, spiritual) to produce multi-perspective dream reports." },
              { q: "Is my dream data private?", a: "Yes. Dreams are encrypted in transit and at rest. You can export or delete your data at any time." },
              { q: "Is spiritual interpretation scientifically valid?", a: "Spiritual content is clearly labeled as symbolic and belief-based — offered as one of many lenses, not as fact." },
              { q: "Can I cancel anytime?", a: "Of course. Cancel from your settings page in two clicks." },
            ].map((f) => (
              <AccordionItem key={f.q} value={f.q} className="glass rounded-xl border border-border/40 px-5">
                <AccordionTrigger className="text-sm font-medium hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      {/* CTA */}
      <section className="relative px-4 pb-24">
        <div className="mx-auto max-w-5xl">
          <Card className="glass-strong relative overflow-hidden border-primary/40 p-10 md:p-16 text-center glow">
            <div className="absolute inset-0 aurora-bg opacity-60" />
            <div className="relative">
              <h2 className="font-display text-3xl font-semibold md:text-5xl">
                Your dreams are <span className="gradient-text">trying to tell you something.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
                Decode them with the world's most advanced multi-perspective AI dream analyzer.
              </p>
              <Button asChild size="lg" className="mt-7 gradient-primary text-primary-foreground glow">
                <Link to="/app/analyze">Analyze My First Dream <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/30 glass-strong">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary glow">
            <Moon className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-semibold">DreamDecode</span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground">Features</a>
          <a href="#how" className="text-sm text-muted-foreground hover:text-foreground">How it works</a>
          <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground">Pricing</a>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="gradient-primary text-primary-foreground">
            <Link to="/auth/register">Get started</Link>
          </Button>
        </div>
      </nav>
    </header>
  );
}

function Section({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={eyebrow.toLowerCase().split(" ")[0]} className="relative px-4 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-primary">{eyebrow}</div>
          <h2 className="mx-auto max-w-2xl text-balance font-display text-3xl font-semibold md:text-5xl">
            {title}
          </h2>
          {subtitle && <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

function DashboardMockup() {
  return (
    <div className="glass-strong card-shadow relative overflow-hidden rounded-2xl border border-border/60 p-1">
      <div className="rounded-xl bg-background/60 p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">AI Dream Report</span>
              <Badge variant="secondary" className="ml-auto text-[10px]">Confidence 92%</Badge>
            </div>
            <h3 className="font-display text-2xl font-semibold">Flying Above the City</h3>
            <p className="text-sm text-muted-foreground">
              You soared over a luminous neon city. The AI detected themes of <span className="text-primary">freedom</span>,
              <span className="text-primary"> control</span>, and <span className="text-primary">ambition</span>.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { label: "Joy", v: 84, color: "from-fuchsia-500 to-purple-500" },
                { label: "Confidence", v: 71, color: "from-indigo-500 to-blue-500" },
                { label: "Fear", v: 18, color: "from-rose-500 to-orange-500" },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-border/40 bg-background/40 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
                  <div className="mt-1 text-xl font-semibold">{s.v}</div>
                  <div className="mt-2 h-1 rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${s.color}`}
                      style={{ width: `${s.v}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {["Flying", "City", "Light", "Freedom", "Control"].map((s) => (
                <Badge key={s} variant="outline" className="border-primary/30 text-primary">{s}</Badge>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Activity className="h-3 w-3 text-primary" /> Intensity
              </div>
              <div className="mt-1 font-display text-3xl font-semibold">91</div>
            </div>
            <div className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-3 w-3 text-primary" /> Pattern
              </div>
              <p className="mt-1 text-xs text-foreground/80">Flying recurs in 18% of your dreams.</p>
            </div>
            <div className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lightbulb className="h-3 w-3 text-primary" /> Insight
              </div>
              <p className="mt-1 text-xs text-foreground/80">Strong correlation with high joy days.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/30 px-4 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md gradient-primary">
            <Moon className="h-3 w-3 text-primary-foreground" />
          </div>
          <span className="text-sm font-medium">DreamDecode AI</span>
        </div>
        <p className="text-xs text-muted-foreground">© 2026 DreamDecode AI. Decode your inner world.</p>
      </div>
    </footer>
  );
}
