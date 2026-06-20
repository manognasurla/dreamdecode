import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Flame, Sparkles, Award, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile — DreamDecode AI" }] }),
  component: Profile,
});

const badges = [
  { icon: Flame, name: "Subconscious Connector", desc: "First dream interpreted with AI." },
  { icon: Trophy, name: "Dream Explorer", desc: "Logged dreams consistently." },
  { icon: Sparkles, name: "Pattern Seeker", desc: "Identified recurring symbols." },
  { icon: Award, name: "Deep Diver", desc: "Recorded high intensity dream." },
];

function Profile() {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [initials, setInitials] = useState("DR");

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const email = user.email;

      fetch(`http://127.0.0.1:5000/profile/${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => {
          setProfileData(data);
          if (data.name) {
            const parts = data.name.split(" ");
            const init = parts.map((p: string) => p[0]).join("").toUpperCase();
            setInitials(init.slice(0, 2) || "DR");
          }
        })
        .catch((err) => console.error("Error loading profile:", err))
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
        <span className="ml-2 text-muted-foreground">Loading your profile…</span>
      </div>
    );
  }

  const creationDateFormatted = profileData?.created_at
    ? new Date(profileData.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "June 20, 2026";

  const cards = [
    { label: "Total Dreams Analyzed", value: String(profileData?.total_dreams_analyzed ?? 0) },
    { label: "Total Journal Entries", value: String(profileData?.total_journal_entries ?? 0) },
    { label: "Most Common Symbol", value: profileData?.most_common_symbol ?? "None" },
    { label: "Most Common Emotion", value: profileData?.most_common_emotion ?? "None" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card className="glass-strong card-shadow border-border/40 p-7">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="gradient-primary text-lg text-primary-foreground">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-semibold">{profileData?.name || "Dream Explorer"}</h1>
            <p className="text-sm text-muted-foreground">{profileData?.email || "explorer@dreamdecode.ai"}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge className="gradient-primary text-primary-foreground">Premium</Badge>
              <Badge variant="outline" className="border-border/60">Account Created: {creationDateFormatted}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((s) => (
          <Card key={s.label} className="glass card-shadow border-border/40 p-4">
            <div className="text-xs text-muted-foreground">{s.label}</div>
            <div className="mt-2 font-display text-2xl font-semibold">{s.value}</div>
          </Card>
        ))}
      </div>

      <Card className="glass card-shadow border-border/40 p-6">
        <h2 className="text-base font-semibold">AI Personality Profile</h2>
        <p className="mt-1 text-xs text-muted-foreground">Generated from your dream patterns.</p>
        <p className="mt-4 text-sm leading-relaxed text-foreground/90">
          You are an <span className="text-primary">introspective explorer</span> with a strong tendency toward
          emotionally vivid dreams. Your imagery skews toward your most frequent elements: <span className="text-primary">{profileData?.most_common_symbol}</span> and feelings of <span className="text-primary">{profileData?.most_common_emotion}</span>. Logging dreams consistently helps compile deeper insights into your waking self.
        </p>
      </Card>

      <Card className="glass card-shadow border-border/40 p-6">
        <h2 className="text-base font-semibold">Achievements & Badges</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {badges.map((b) => (
            <div key={b.name} className="rounded-xl border border-border/40 bg-background/30 p-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl gradient-primary glow">
                <b.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="mt-3 text-sm font-semibold">{b.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">{b.desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
export default Profile;
