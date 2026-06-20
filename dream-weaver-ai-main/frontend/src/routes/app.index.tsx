import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Sparkles,
  TrendingUp,
  Flame,
  Hash,
  Heart,
  Brain,
  ArrowRight,
  Lightbulb,
  Moon,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — DreamDecode AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [userName, setUserName] = useState("Dream Explorer");
  const [statsCards, setStatsCards] = useState<any[]>([]);
  const [intensityTrend, setIntensityTrend] = useState<any[]>([]);
  const [insightsList, setInsightsList] = useState<any[]>([]);
  const [monthlyActivity, setMonthlyActivity] = useState<any[]>([]);
  const [recentDreams, setRecentDreams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      setUserName(user.name || "Dream Explorer");
      const email = user.email;

      const fetchData = async () => {
        try {
          const [profileRes, analyticsRes, insightsRes, dreamsRes] = await Promise.all([
            fetch(`http://127.0.0.1:5000/profile/${encodeURIComponent(email)}`),
            fetch(`http://127.0.0.1:5000/analytics/${encodeURIComponent(email)}`),
            fetch(`http://127.0.0.1:5000/insights/${encodeURIComponent(email)}`),
            fetch(`http://127.0.0.1:5000/dreams/${encodeURIComponent(email)}`)
          ]);

          const profile = await profileRes.json();
          const analytics = await analyticsRes.json();
          const insights = await insightsRes.json();
          const dreams = await dreamsRes.json();

          // Calculate average sleep quality
          const sqTrend = analytics.sleep_quality_trend || [];
          const avgSleep = sqTrend.length > 0
            ? (sqTrend.reduce((acc: number, curr: any) => acc + curr.sleepQuality, 0) / sqTrend.length).toFixed(1)
            : "7.0";

          // Map to stats cards
          const cards = [
            { label: "Dreams Analyzed", value: String(profile.total_dreams_analyzed || 0), icon: Brain, change: "Analyzed with AI" },
            { label: "Dream Streak", value: `${analytics.streak || 0} days`, icon: Flame, change: "Personal streak" },
            { label: "Most Common Symbol", value: profile.most_common_symbol || "None", icon: Hash, change: "Subconscious theme" },
            { label: "Dominant Emotion", value: profile.most_common_emotion || "None", icon: Heart, change: "Main emotional focus" },
            { label: "Average Sleep Quality", value: `${avgSleep}/10`, icon: Moon, change: "Based on recent logs" },
          ];

          setStatsCards(cards);
          setIntensityTrend(analytics.intensity_trend || []);
          setInsightsList(insights || []);
          setMonthlyActivity(analytics.monthly_activity || []);
          setRecentDreams(dreams || []);
        } catch (error) {
          console.error("Dashboard fetch error:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading your personalized dashboard…</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Welcome Back, {userName} 👋</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's what your unconscious has been up to.
          </p>
        </div>
        <Button asChild className="gradient-primary text-primary-foreground">
          <Link to="/app/analyze"><Sparkles className="mr-1.5 h-4 w-4" /> Analyze new dream</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statsCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card className="glass card-shadow border-border/40 p-4 h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="mt-2 font-display text-2xl font-semibold">{s.value}</div>
              <div className="mt-1 text-[11px] text-muted-foreground">{s.change}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="glass card-shadow border-border/40 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Dream Intensity Trend</h2>
              <p className="text-xs text-muted-foreground">Last 6 logs</p>
            </div>
            <Badge variant="secondary" className="text-xs">Dynamic tracking</Badge>
          </div>
          <div className="mt-5 h-56">
            {intensityTrend.length > 0 ? (
              <ResponsiveContainer>
                <AreaChart data={intensityTrend}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.68 0.22 290)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="oklch(0.68 0.22 290)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "oklch(0.18 0.035 280)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="intensity" stroke="oklch(0.68 0.22 290)" strokeWidth={2.5} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No intensity trend data yet. Log a dream to see insights.
              </div>
            )}
          </div>
        </Card>

        <Card className="glass card-shadow border-border/40 p-6">
          <h2 className="text-base font-semibold">AI Insight Panel</h2>
          <p className="text-xs text-muted-foreground">Auto-generated for you</p>
          <div className="mt-4 space-y-3">
            {insightsList.slice(0, 4).map((i, idx) => (
              <div key={idx} className="flex gap-3 rounded-lg border border-border/40 bg-background/30 p-3">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <div className="text-sm font-medium leading-snug">{i.title}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{i.body}</div>
                </div>
              </div>
            ))}
            {insightsList.length === 0 && (
              <div className="text-xs text-muted-foreground text-center py-6">
                Analyzing your dream patterns... Insights will appear here.
              </div>
            )}
          </div>
          <Button asChild variant="ghost" size="sm" className="mt-4 w-full">
            <Link to="/app/insights">View all insights <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
          </Button>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="glass card-shadow border-border/40 p-6 lg:col-span-1">
          <h2 className="text-base font-semibold">Monthly Activity</h2>
          <div className="mt-5 h-40">
            {monthlyActivity.length > 0 ? (
              <ResponsiveContainer>
                <LineChart data={monthlyActivity}>
                  <XAxis dataKey="month" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "oklch(0.18 0.035 280)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="dreams" stroke="oklch(0.65 0.2 250)" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No activity data yet.
              </div>
            )}
          </div>
        </Card>

        <Card className="glass card-shadow border-border/40 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent Dreams</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/app/journal">View journal <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {recentDreams.slice(0, 4).map((d) => (
              <button 
                key={d.id} 
                onClick={() => {
                  if (d.analysis) {
                    sessionStorage.setItem("dd_last_result", JSON.stringify({
                      ...d.analysis,
                      title: d.title,
                      description: d.dream_text
                    }));
                    window.location.href = "/app/result";
                  } else {
                    // Pre-fill analyzer if not yet analyzed
                    sessionStorage.setItem("dd_prefill", JSON.stringify({
                      title: d.title,
                      description: d.dream_text,
                      mood: d.mood,
                      sleepQuality: d.sleep_quality,
                      tags: d.tags
                    }));
                    window.location.href = "/app/analyze";
                  }
                }} 
                className="w-full text-left block"
              >
                <div className="flex items-center gap-4 rounded-lg border border-border/40 bg-background/30 p-3 transition hover:border-primary/40 hover:bg-background/50">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary text-xs font-semibold text-primary-foreground">
                    {d.analysis ? d.analysis.intensity : 60}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{d.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {d.created_at ? d.created_at.slice(0, 10) : "Recent"} · {d.emotion}
                    </div>
                  </div>
                  <div className="hidden gap-1 md:flex">
                    {d.symbols.slice(0, 2).map((s: string) => (
                      <Badge key={s} variant="outline" className="border-border/60 text-[10px]">{s}</Badge>
                    ))}
                  </div>
                </div>
              </button>
            ))}
            {recentDreams.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-10">
                You haven't logged any dreams yet. Click "Analyze new dream" to start!
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
