import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, BookHeart, Plus, Trash2, Sparkles, Save, Moon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/diary")({
  head: () => ({ meta: [{ title: "Dream Diary — DreamDecode AI" }] }),
  component: Diary,
});

type DiaryEntry = {
  id: string;
  date: string; // yyyy-MM-dd
  title: string;
  body: string;
  mood: string;
  intensity: number;
  tags: string[];
  createdAt: number;
};

const STORAGE_KEY = "dreamdecode.diary.v1";
const MOODS = ["Peaceful", "Joyful", "Anxious", "Fearful", "Curious", "Sad", "Excited", "Reflective"];

function load(): DiaryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}
function save(entries: DiaryEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function Diary() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [date, setDate] = useState<Date>(new Date());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("Reflective");
  const [intensity, setIntensity] = useState(60);
  const [tagsInput, setTagsInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setEntries(load());
  }, []);

  const dateKey = format(date, "yyyy-MM-dd");
  const todays = useMemo(
    () => entries.filter((e) => e.date === dateKey).sort((a, b) => b.createdAt - a.createdAt),
    [entries, dateKey],
  );
  const datesWithEntries = useMemo(() => new Set(entries.map((e) => e.date)), [entries]);

  function reset() {
    setTitle("");
    setBody("");
    setMood("Reflective");
    setIntensity(60);
    setTagsInput("");
    setEditingId(null);
  }

  function handleSave() {
    if (!title.trim() || !body.trim()) {
      toast.error("Add a title and describe your dream.");
      return;
    }
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    let next: DiaryEntry[];
    if (editingId) {
      next = entries.map((e) =>
        e.id === editingId ? { ...e, title, body, mood, intensity, tags, date: dateKey } : e,
      );
      toast.success("Dream updated");
    } else {
      const entry: DiaryEntry = {
        id: crypto.randomUUID(),
        date: dateKey,
        title,
        body,
        mood,
        intensity,
        tags,
        createdAt: Date.now(),
      };
      next = [entry, ...entries];
      toast.success("Saved to your diary");
    }
    setEntries(next);
    save(next);
    reset();
  }

  function handleEdit(e: DiaryEntry) {
    setEditingId(e.id);
    setTitle(e.title);
    setBody(e.body);
    setMood(e.mood);
    setIntensity(e.intensity);
    setTagsInput(e.tags.join(", "));
    setDate(new Date(e.date));
  }

  function handleDelete(id: string) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    save(next);
    if (editingId === id) reset();
    toast.success("Entry removed");
  }

  function handleAnalyze(e: DiaryEntry) {
    sessionStorage.setItem(
      "dd_prefill",
      JSON.stringify({
        title: e.title,
        description: e.body,
        mood: e.mood,
        sleepQuality: 7,
        tags: e.tags,
      }),
    );
    navigate({ to: "/app/analyze" });
  }



  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold flex items-center gap-2">
            <BookHeart className="h-7 w-7 text-primary" /> Dream Diary
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A private day-by-day journal of your dreams. Stored locally on this device.
          </p>
        </div>
        <Badge variant="secondary" className="text-xs">
          {entries.length} {entries.length === 1 ? "entry" : "entries"} total
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Left: Calendar */}
        <Card className="glass card-shadow border-border/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium">Pick a date</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="border-border/60 bg-background/40">
                  <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                  {format(date, "PP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => d && setDate(d)}
            className="pointer-events-auto rounded-lg border border-border/40 bg-background/20 p-2"
            modifiers={{ hasEntry: (d) => datesWithEntries.has(format(d, "yyyy-MM-dd")) }}
            modifiersClassNames={{
              hasEntry: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:h-1 after:w-1 after:rounded-full after:bg-primary",
            }}
          />
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> days with entries
          </div>
        </Card>

        {/* Right: Editor + Entries */}
        <div className="space-y-6">
          <Card className="glass card-shadow border-border/40 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">
                  {editingId ? "Edit entry" : "New entry"}
                </h2>
                <p className="text-xs text-muted-foreground">For {format(date, "EEEE, MMMM d, yyyy")}</p>
              </div>
              {editingId && (
                <Button variant="ghost" size="sm" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>

            <div className="space-y-4">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Dream title (e.g. Flying over the city)"
                className="bg-background/40"
              />
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe your dream in as much detail as you remember..."
                rows={6}
                className="resize-none bg-background/40"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Mood</label>
                  <Select value={mood} onValueChange={setMood}>
                    <SelectTrigger className="bg-background/40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MOODS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Intensity · {intensity}
                  </label>
                  <Slider
                    value={[intensity]}
                    onValueChange={(v) => setIntensity(v[0])}
                    min={0}
                    max={100}
                    step={1}
                    className="py-2"
                  />
                </div>
              </div>

              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags, comma separated (water, flying, family)"
                className="bg-background/40"
              />

              <div className="flex flex-wrap gap-2">
                <Button onClick={handleSave} className="gradient-primary text-primary-foreground glow">
                  {editingId ? <Save className="mr-1.5 h-4 w-4" /> : <Plus className="mr-1.5 h-4 w-4" />}
                  {editingId ? "Save changes" : "Add to diary"}
                </Button>
                <Button variant="outline" className="border-border/60 bg-background/40" asChild>
                  <a href="/app/analyze">
                    <Sparkles className="mr-1.5 h-4 w-4" /> Analyze with AI
                  </a>
                </Button>
              </div>
            </div>
          </Card>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">
                Entries for {format(date, "MMMM d")}
              </h3>
              <Badge variant="outline" className="border-border/60 text-[10px]">
                {todays.length} {todays.length === 1 ? "dream" : "dreams"}
              </Badge>
            </div>

            {todays.length === 0 ? (
              <Card className="glass card-shadow border-dashed border-border/60 p-10 text-center">
                <Moon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm font-medium">No dreams recorded for this day</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use the form above to add your first entry.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {todays.map((e) => (
                  <Card key={e.id} className="glass card-shadow border-border/40 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-medium">{e.title}</h4>
                          <Badge variant="secondary" className="text-[10px]">{e.mood}</Badge>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{e.body}</p>
                        {e.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {e.tags.map((t) => (
                              <Badge key={t} variant="outline" className="border-border/60 text-[10px]">
                                #{t}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="mt-3 flex items-center gap-2">
                          <div className="h-1 w-24 overflow-hidden rounded-full bg-muted">
                            <div className="h-full gradient-primary" style={{ width: `${e.intensity}%` }} />
                          </div>
                          <span className="text-[10px] text-muted-foreground">intensity {e.intensity}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col gap-1">
                        <Button
                          size="sm"
                          className="gradient-primary text-primary-foreground"
                          onClick={() => handleAnalyze(e)}
                        >
                          <Sparkles className="mr-1 h-3.5 w-3.5" /> Analyze
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleEdit(e)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(e.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
