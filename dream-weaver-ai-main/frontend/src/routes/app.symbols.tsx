import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Search, Hash, Loader2, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/symbols")({
  head: () => ({ meta: [{ title: "Dream Symbols — DreamDecode AI" }] }),
  component: Symbols,
});

type SymbolItem = {
  name: string;
  category: string;
  frequency: number;
  meaning: string;
};

function Symbols() {
  const [q, setQ] = useState("");
  const [symbols, setSymbols] = useState<SymbolItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const email = user.email;

      fetch(`http://127.0.0.1:5000/symbols/${encodeURIComponent(email)}`)
        .then((res) => res.json())
        .then((data) => {
          setSymbols(data || []);
        })
        .catch((err) => console.error("Error loading symbols:", err))
        .finally(() => setLoading(false));
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }, []);

  const filtered = symbols.filter(
    (s) =>
      s.name.toLowerCase().includes(q.toLowerCase()) ||
      s.category.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dream Symbol Encyclopedia</h1>
        <p className="mt-1 text-sm text-muted-foreground">Browse your custom library of detected dream symbols and meanings.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search symbols…" className="bg-background/40 pl-9" />
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading symbols…</span>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <Card key={s.name} className="glass card-shadow border-border/40 p-5 transition hover:border-primary/40">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
                  <Hash className="h-5 w-5 text-primary-foreground" />
                </div>
                <Badge variant="secondary" className="text-[10px]">{s.category}</Badge>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold">{s.name}</h3>
              <p className="mt-1.5 line-clamp-3 text-xs text-muted-foreground">{s.meaning}</p>
              <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Appears in {s.frequency} dream{s.frequency !== 1 ? "s" : ""}</span>
              </div>
            </Card>
          ))}
          {symbols.length === 0 && (
            <div className="col-span-full py-16 text-center">
              <Sparkles className="mx-auto h-12 w-12 text-muted-foreground/30 animate-pulse" />
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground/80">No Symbols Logged Yet</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
                Symbols are extracted automatically when you analyze your dreams with AI. Try posting a new dream narrative!
              </p>
            </div>
          )}
          {symbols.length > 0 && filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No matching symbols found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Symbols;
