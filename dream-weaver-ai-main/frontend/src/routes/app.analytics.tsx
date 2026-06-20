import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { weeklyTrend } from "@/lib/sample-data";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({ meta: [{ title: "Dream Analytics — DreamDecode AI" }] }),
  component: Analytics,
});

const tooltip = { contentStyle: { background: "oklch(0.18 0.035 280)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 8 } };
const palette = ["oklch(0.68 0.22 290)", "oklch(0.65 0.2 250)", "oklch(0.7 0.18 210)", "oklch(0.72 0.2 330)", "oklch(0.78 0.18 180)", "oklch(0.65 0.22 30)"];

function Analytics() {
  const [loading, setLoading] = useState(true);
  const [monthlyActivity, setMonthlyActivity] = useState<any[]>([]);
  const [emotionDistribution, setEmotionDistribution] = useState<any[]>([]);
  const [symbolFrequency, setSymbolFrequency] = useState<any[]>([]);
  const [sleepQualityTrend, setSleepQualityTrend] = useState<any[]>([]);
  const [moodAnalysis, setMoodAnalysis] = useState<any[]>([]);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const email = user.email;

      fetch(`http://127.0.0.1:5000/analytics/${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => {
          setMonthlyActivity(data.monthly_activity || []);
          setEmotionDistribution(data.emotion_distribution || []);
          setSymbolFrequency(data.symbol_frequency || []);
          setSleepQualityTrend(data.sleep_quality_trend || []);
          setMoodAnalysis(data.mood_analysis || []);
        })
        .catch((err) => console.error("Error fetching analytics:", err))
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
        <span className="ml-2 text-muted-foreground">Loading dream analytics…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dream Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">A deep look at the data behind your dreams.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Emotion Distribution" subtitle="Across all analyzed dreams">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={emotionDistribution} dataKey="value" nameKey="emotion" innerRadius={60} outerRadius={95} paddingAngle={3}>
                {emotionDistribution.map((_, i) => <Cell key={i} fill={palette[i % palette.length]} />)}
              </Pie>
              <Tooltip {...tooltip} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Dreams per Month" subtitle="Dream logging frequency">
          <ResponsiveContainer>
            <BarChart data={monthlyActivity}>
              <XAxis dataKey="month" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip {...tooltip} />
              <Bar dataKey="dreams" fill="oklch(0.68 0.22 290)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Symbol Frequency" subtitle="Recurring symbols in your dreams">
          <ResponsiveContainer>
            <BarChart data={symbolFrequency} layout="vertical">
              <XAxis type="number" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis dataKey="symbol" type="category" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} width={100} />
              <Tooltip {...tooltip} />
              <Bar dataKey="count" fill="oklch(0.65 0.2 250)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sleep Quality Trends" subtitle="Scores logged over recent entries">
          <ResponsiveContainer>
            <AreaChart data={sleepQualityTrend}>
              <defs>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.72 0.2 330)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="oklch(0.72 0.2 330)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 10]} />
              <Tooltip {...tooltip} />
              <Area dataKey="sleepQuality" stroke="oklch(0.72 0.2 330)" strokeWidth={2.5} fill="url(#g2)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Emotional Trend" subtitle="Daily emotional fluctuations (demo representation)">
          <ResponsiveContainer>
            <LineChart data={weeklyTrend}>
              <XAxis dataKey="day" stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="oklch(0.7 0.025 280)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip {...tooltip} />
              <Line dataKey="joy" stroke="oklch(0.68 0.22 290)" strokeWidth={2} dot={false} />
              <Line dataKey="fear" stroke="oklch(0.65 0.22 30)" strokeWidth={2} dot={false} />
              <Line dataKey="anxiety" stroke="oklch(0.72 0.2 60)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Mood Before Sleep Analysis" subtitle="Distribution of pre-sleep emotional states">
          <ResponsiveContainer>
            <RadarChart data={moodAnalysis}>
              <PolarGrid stroke="oklch(1 0 0 / 0.1)" />
              <PolarAngleAxis dataKey="cat" stroke="oklch(0.7 0.025 280)" fontSize={11} />
              <Radar dataKey="v" stroke="oklch(0.68 0.22 290)" fill="oklch(0.68 0.22 290)" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Card className="glass card-shadow border-border/40 p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="h-64">{children}</div>
    </Card>
  );
}
