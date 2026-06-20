export type Dream = {
  id: string;
  date: string;
  title: string;
  description: string;
  emotion: string;
  symbols: string[];
  intensity: number;
  status: "analyzed" | "pending";
  mood?: string;
  sleepQuality?: number;
};

export const sampleDreams: Dream[] = [
  {
    id: "d1",
    date: "2026-06-18",
    title: "Endless Ocean",
    description: "I was floating on a vast calm ocean under a violet sky, with no land in sight.",
    emotion: "Calm",
    symbols: ["Water", "Sky", "Solitude"],
    intensity: 72,
    status: "analyzed",
    mood: "Reflective",
    sleepQuality: 8,
  },
  {
    id: "d2",
    date: "2026-06-16",
    title: "The Examination",
    description: "I walked into a final exam I hadn't studied for. The questions kept changing.",
    emotion: "Anxiety",
    symbols: ["Examination", "Time", "School"],
    intensity: 88,
    status: "analyzed",
    mood: "Stressed",
    sleepQuality: 5,
  },
  {
    id: "d3",
    date: "2026-06-14",
    title: "Flying Above the City",
    description: "I lifted off slowly and soared over a glowing neon city.",
    emotion: "Joy",
    symbols: ["Flying", "City", "Light"],
    intensity: 91,
    status: "analyzed",
    mood: "Excited",
    sleepQuality: 9,
  },
  {
    id: "d4",
    date: "2026-06-12",
    title: "The Snake in the Garden",
    description: "A long green snake circled me in an overgrown garden but didn't strike.",
    emotion: "Fear",
    symbols: ["Snake", "Forest", "Transformation"],
    intensity: 76,
    status: "analyzed",
    mood: "Wary",
    sleepQuality: 6,
  },
  {
    id: "d5",
    date: "2026-06-10",
    title: "Lost in a Library",
    description: "Infinite shelves of books in every language. I was searching for one specific page.",
    emotion: "Curiosity",
    symbols: ["Library", "Books", "Search"],
    intensity: 64,
    status: "analyzed",
    mood: "Curious",
    sleepQuality: 7,
  },
  {
    id: "d6",
    date: "2026-06-08",
    title: "Burning Forest",
    description: "Trees were on fire all around me. I felt the heat but couldn't move.",
    emotion: "Fear",
    symbols: ["Fire", "Forest", "Paralysis"],
    intensity: 94,
    status: "analyzed",
    mood: "Terrified",
    sleepQuality: 4,
  },
  {
    id: "d7",
    date: "2026-06-06",
    title: "Grandmother's House",
    description: "I was back at my grandmother's old house. Everything looked exactly the same.",
    emotion: "Sadness",
    symbols: ["Family", "Memory", "House"],
    intensity: 68,
    status: "analyzed",
    mood: "Nostalgic",
    sleepQuality: 7,
  },
  {
    id: "d8",
    date: "2026-06-04",
    title: "Falling Into Stars",
    description: "I fell upward into a galaxy of bright purple stars.",
    emotion: "Joy",
    symbols: ["Stars", "Falling", "Sky"],
    intensity: 82,
    status: "analyzed",
    mood: "Wonder",
    sleepQuality: 8,
  },
];

export const monthlyActivity = [
  { month: "Jan", dreams: 8 },
  { month: "Feb", dreams: 12 },
  { month: "Mar", dreams: 15 },
  { month: "Apr", dreams: 18 },
  { month: "May", dreams: 22 },
  { month: "Jun", dreams: 27 },
];

export const emotionDistribution = [
  { emotion: "Joy", value: 28, color: "var(--chart-1)" },
  { emotion: "Fear", value: 22, color: "var(--chart-4)" },
  { emotion: "Anxiety", value: 18, color: "var(--chart-2)" },
  { emotion: "Calm", value: 14, color: "var(--chart-3)" },
  { emotion: "Sadness", value: 10, color: "var(--chart-5)" },
  { emotion: "Curiosity", value: 8, color: "var(--chart-2)" },
];

export const symbolFrequency = [
  { symbol: "Water", count: 35 },
  { symbol: "Flying", count: 28 },
  { symbol: "Snake", count: 21 },
  { symbol: "Fire", count: 18 },
  { symbol: "School", count: 16 },
  { symbol: "Forest", count: 14 },
  { symbol: "Stars", count: 11 },
];

export const weeklyTrend = [
  { day: "Mon", joy: 4, fear: 2, anxiety: 3 },
  { day: "Tue", joy: 3, fear: 4, anxiety: 5 },
  { day: "Wed", joy: 5, fear: 3, anxiety: 2 },
  { day: "Thu", joy: 6, fear: 2, anxiety: 3 },
  { day: "Fri", joy: 7, fear: 1, anxiety: 2 },
  { day: "Sat", joy: 8, fear: 1, anxiety: 1 },
  { day: "Sun", joy: 6, fear: 3, anxiety: 2 },
];

export const intensityTrend = [
  { date: "W1", intensity: 60 },
  { date: "W2", intensity: 72 },
  { date: "W3", intensity: 68 },
  { date: "W4", intensity: 81 },
  { date: "W5", intensity: 75 },
  { date: "W6", intensity: 88 },
];

export const symbolLibrary = [
  { name: "Water", category: "Nature", frequency: 35, meaning: "Emotions, the unconscious, transformation." },
  { name: "Snake", category: "Animal", frequency: 21, meaning: "Hidden fears, healing, rebirth." },
  { name: "Fire", category: "Element", frequency: 18, meaning: "Passion, destruction, purification." },
  { name: "Flying", category: "Action", frequency: 28, meaning: "Freedom, ambition, transcendence." },
  { name: "Forest", category: "Place", frequency: 14, meaning: "Unknown territory, the unconscious mind." },
  { name: "Stars", category: "Sky", frequency: 11, meaning: "Hope, destiny, guidance." },
  { name: "Ocean", category: "Nature", frequency: 19, meaning: "Depth of feeling, vastness, mystery." },
  { name: "Death", category: "Symbolic", frequency: 7, meaning: "Endings, transformation, new beginnings." },
  { name: "School", category: "Place", frequency: 16, meaning: "Self-evaluation, social pressure." },
  { name: "House", category: "Place", frequency: 12, meaning: "The self, identity, memory." },
  { name: "Sky", category: "Nature", frequency: 17, meaning: "Possibility, perspective, the divine." },
  { name: "Library", category: "Place", frequency: 6, meaning: "Knowledge, searching, the inner mind." },
];

export const insights = [
  { title: "Water appears in 35% of your dreams", body: "A recurring symbol of emotional depth and change.", tone: "primary" as const },
  { title: "Fear-related dreams up 12% this month", body: "Stress may be elevated. Consider rest and reflection.", tone: "destructive" as const },
  { title: "Flying dreams correlate with positive emotions", body: "When you fly, joy scores spike by 64%.", tone: "accent" as const },
  { title: "You frequently dream about examinations", body: "Often linked to performance pressure or self-evaluation.", tone: "muted" as const },
  { title: "Sleep quality predicts dream intensity", body: "Lower sleep quality (<6) correlates with 28% higher intensity.", tone: "primary" as const },
  { title: "Positive dream frequency up 20%", body: "A meaningful upward trend in joy-themed imagery.", tone: "accent" as const },
];
