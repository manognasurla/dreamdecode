import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { Search, Filter, Trash2, Edit3, Eye, Sparkles, Loader2, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

export const Route = createFileRoute("/app/journal")({
  head: () => ({ meta: [{ title: "Dream Journal — DreamDecode AI" }] }),
  component: Journal,
});

type Dream = {
  id: string;
  created_at: string;
  title: string;
  dream_text: string;
  mood: string;
  sleep_quality: number;
  tags: string[];
  emotion: string;
  symbols: string[];
  status: "analyzed" | "pending";
  analysis?: any;
};

function Journal() {
  const navigate = useNavigate();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all, analyzed, pending
  
  // Modals state
  const [viewDream, setViewDream] = useState<Dream | null>(null);
  const [editDream, setEditDream] = useState<Dream | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  // Edit Form state
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editMood, setEditMood] = useState("");
  const [editSleepQuality, setEditSleepQuality] = useState([7]);
  const [editTags, setEditTags] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  const fetchDreams = async (email: string) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/dreams/${encodeURIComponent(email)}`);
      const data = await response.json();
      setDreams(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load dreams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.email) {
          setUserEmail(user.email);
          fetchDreams(user.email);
        }
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    }
  }, []);

  // Filter and Search logic
  const filtered = useMemo(() => {
    return dreams.filter((d) => {
      // 1. Search Query
      const matchesSearch = 
        d.title.toLowerCase().includes(q.toLowerCase()) ||
        d.dream_text.toLowerCase().includes(q.toLowerCase()) ||
        d.emotion.toLowerCase().includes(q.toLowerCase()) ||
        d.symbols.some((s) => s.toLowerCase().includes(q.toLowerCase()));
      
      // 2. Status Filter
      const matchesStatus = 
        statusFilter === "all" ||
        d.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [dreams, q, statusFilter]);

  // Open Edit Modal
  const openEdit = (dream: Dream) => {
    setEditDream(dream);
    setEditTitle(dream.title);
    setEditBody(dream.dream_text);
    setEditMood(dream.mood);
    setEditSleepQuality([dream.sleep_quality]);
    setEditTags(dream.tags ? dream.tags.join(", ") : "");
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDream) return;

    setEditLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:5000/dream/${editDream.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_email: userEmail,
          title: editTitle,
          dream_text: editBody,
          mood: editMood,
          sleep_quality: editSleepQuality[0],
          tags: editTags ? editTags.split(",").map(t => t.trim()).filter(Boolean) : []
        })
      });

      const res = await response.json();
      if (res.success) {
        toast.success("Dream updated successfully!");
        setEditDream(null);
        fetchDreams(userEmail);
      } else {
        toast.error(res.message || "Failed to update dream.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during update.");
    } finally {
      setEditLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/dream/${deleteConfirmId}?user_email=${encodeURIComponent(userEmail)}`, {
        method: "DELETE"
      });
      const res = await response.json();
      if (res.success) {
        toast.success("Dream deleted successfully.");
        setDeleteConfirmId(null);
        fetchDreams(userEmail);
      } else {
        toast.error(res.message || "Failed to delete dream.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error during deletion.");
    }
  };

  // Navigate to Analyze for pending dreams
  const handleAnalyzeClick = (dream: Dream) => {
    sessionStorage.setItem("dd_prefill", JSON.stringify({
      title: dream.title,
      description: dream.dream_text,
      mood: dream.mood,
      sleepQuality: dream.sleep_quality,
      tags: dream.tags
    }));
    navigate({ to: "/app/analyze" });
  };

  // Open Full Report
  const viewReport = (dream: Dream) => {
    if (!dream.analysis) return;
    sessionStorage.setItem("dd_last_result", JSON.stringify({
      ...dream.analysis,
      title: dream.title,
      description: dream.dream_text
    }));
    navigate({ to: "/app/result" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Dream Journal</h1>
        <p className="mt-1 text-sm text-muted-foreground">Every dream you've analyzed, organized and searchable.</p>
      </div>

      <Card className="glass card-shadow border-border/40 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-64 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dreams, symbols, emotions…" className="bg-background/40 pl-9" />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] bg-background/40 border-border/60">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dreams</SelectItem>
                <SelectItem value="analyzed">AI Analyzed</SelectItem>
                <SelectItem value="pending">Pending Analysis</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-sm text-muted-foreground">Loading journal entries…</span>
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-xl border border-border/40 bg-background/20">
            <Table>
              <TableHeader>
                <TableRow className="border-border/40 hover:bg-transparent">
                  <TableHead>Date</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Dominant Emotion</TableHead>
                  <TableHead>Symbols</TableHead>
                  <TableHead>Intensity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((d) => (
                  <TableRow key={d.id} className="border-border/40 hover:bg-background/30 transition">
                    <TableCell className="text-xs text-muted-foreground">
                      {d.created_at ? d.created_at.slice(0, 10) : "Recent"}
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">{d.title}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs capitalize">{d.emotion}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {d.symbols.slice(0, 3).map((s) => (
                          <Badge key={s} variant="outline" className="border-border/60 text-[10px]">{s}</Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <div className="h-full gradient-primary" style={{ width: `${d.analysis ? d.analysis.intensity : 60}%` }} />
                        </div>
                        <span className="text-xs">{d.analysis ? d.analysis.intensity : 60}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={d.status === "analyzed" ? "bg-primary/15 text-primary hover:bg-primary/20" : "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20"}>
                        {d.status === "analyzed" ? "AI Analyzed" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-background/50" onClick={() => setViewDream(d)}>
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-background/50" onClick={() => openEdit(d)}>
                          <Edit3 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/15 text-muted-foreground hover:text-destructive" onClick={() => setDeleteConfirmId(d.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      No dreams found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* VIEW DIALOG */}
      <Dialog open={!!viewDream} onOpenChange={(open) => !open && setViewDream(null)}>
        <DialogContent className="glass-strong border-border/40 text-foreground max-w-2xl max-h-[85vh] overflow-y-auto">
          {viewDream && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className="border-border/60">
                    <Calendar className="mr-1 h-3 w-3" /> {viewDream.created_at ? viewDream.created_at.slice(0, 10) : "Recent"}
                  </Badge>
                  <Badge className={viewDream.status === "analyzed" ? "bg-primary/15 text-primary" : "bg-yellow-500/10 text-yellow-400"}>
                    {viewDream.status === "analyzed" ? "AI Analyzed" : "Pending Analysis"}
                  </Badge>
                </div>
                <DialogTitle className="font-display text-2xl font-semibold">{viewDream.title}</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Logged mood before sleep: <span className="text-primary font-medium">{viewDream.mood}</span> · Sleep Quality: <span className="text-primary font-medium">{viewDream.sleep_quality}/10</span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 my-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Dream Narrative</h4>
                  <p className="bg-background/40 border border-border/40 rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap">{viewDream.dream_text}</p>
                </div>

                {viewDream.tags && viewDream.tags.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Tags</h4>
                    <div className="flex flex-wrap gap-1">
                      {viewDream.tags.map(t => (
                        <Badge key={t} variant="outline" className="border-border/60">{t}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {viewDream.status === "analyzed" && viewDream.analysis && (
                  <div className="border-t border-border/40 pt-4 space-y-3">
                    <h3 className="font-semibold text-sm flex items-center gap-1.5 text-primary">
                      <Sparkles className="h-4 w-4" /> AI Interpretation Snippet
                    </h3>
                    <div className="grid gap-3 md:grid-cols-2 text-xs">
                      <div className="glass border border-border/40 p-3 rounded-lg">
                        <span className="font-semibold text-muted-foreground uppercase block mb-1">Subconscious Summary</span>
                        {viewDream.analysis.summary}
                      </div>
                      <div className="glass border border-border/40 p-3 rounded-lg">
                        <span className="font-semibold text-muted-foreground uppercase block mb-1">Psychological Angle</span>
                        {viewDream.analysis.psychology}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter className="flex items-center gap-2 mt-4">
                <Button variant="ghost" className="border-border/60" onClick={() => setViewDream(null)}>Close</Button>
                {viewDream.status === "analyzed" ? (
                  <Button className="gradient-primary text-primary-foreground" onClick={() => viewReport(viewDream)}>
                    <Sparkles className="mr-1.5 h-4 w-4" /> View Full Report
                  </Button>
                ) : (
                  <Button className="gradient-primary text-primary-foreground" onClick={() => handleAnalyzeClick(viewDream)}>
                    <Sparkles className="mr-1.5 h-4 w-4" /> Analyze with AI
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={!!editDream} onOpenChange={(open) => !open && setEditDream(null)}>
        <DialogContent className="glass-strong border-border/40 text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Dream Log</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 my-2">
            <div>
              <Label htmlFor="edit-t">Title</Label>
              <Input id="edit-t" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required className="mt-1 bg-background/40" />
            </div>
            <div>
              <Label htmlFor="edit-d">Narrative</Label>
              <Textarea id="edit-d" value={editBody} onChange={(e) => setEditBody(e.target.value)} required rows={5} className="mt-1 bg-background/40 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mood Before Sleep</Label>
                <Select value={editMood} onValueChange={setEditMood}>
                  <SelectTrigger className="mt-1 bg-background/40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Calm", "Stressed", "Excited", "Sad", "Anxious", "Reflective", "Tired", "Peaceful", "Joyful", "Fearful", "Curious"].map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sleep Quality: <span className="text-primary">{editSleepQuality[0]}/10</span></Label>
                <Slider value={editSleepQuality} onValueChange={setEditSleepQuality} min={1} max={10} step={1} className="mt-3" />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-tg">Tags (comma-separated)</Label>
              <Input id="edit-tg" value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="e.g. water, flying, dream" className="mt-1 bg-background/40" />
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="ghost" onClick={() => setEditDream(null)}>Cancel</Button>
              <Button type="submit" disabled={editLoading} className="gradient-primary text-primary-foreground">
                {editLoading ? "Saving changes..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRM DIALOG */}
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="glass-strong border-border/40 text-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete Dream Log?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this dream entry and all its AI interpretation data? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
