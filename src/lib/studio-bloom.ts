export type BlockStatus = "pending" | "done" | "half" | "partial" | "skip";

export interface Block {
  id: string;
  date: string;
  title: string;
  emoji: string;
  color: string;
  start_time: string | null;
  end_time: string | null;
  music_url: string | null;
  status: BlockStatus;
  xp: number;
  is_tracked: boolean;
  created_at: string;
}

export const PASTEL_COLORS = [
  { key: "lilac", label: "Lilac", hex: "#e9e3ff", ring: "#c9b8ff" },
  { key: "blush", label: "Blush", hex: "#ffe3f1", ring: "#ff9dc6" },
  { key: "cream", label: "Cream", hex: "#fff7ef", ring: "#f0d9b5" },
  { key: "mint", label: "Mint", hex: "#d6f5e3", ring: "#8fdcaf" },
  { key: "peach", label: "Peach", hex: "#ffd9c2", ring: "#ffab7d" },
  { key: "sky", label: "Sky", hex: "#d6ecff", ring: "#8ec6ff" },
  { key: "butter", label: "Butter", hex: "#fff2c2", ring: "#f5d76e" },
];

export function colorHex(key: string) {
  return PASTEL_COLORS.find((c) => c.key === key)?.hex ?? "#e9e3ff";
}
export function colorRing(key: string) {
  return PASTEL_COLORS.find((c) => c.key === key)?.ring ?? "#c9b8ff";
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[m - 1]} ${d}`;
}

export type Mood = "morning" | "midday" | "evening";

export function moodForHour(hour: number): Mood {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 21) return "midday";
  return "evening";
}

export interface MoodTheme {
  mood: Mood;
  title: string;
  greeting: string;
  accent: string;
  accentSoft: string;
  gradient: string;
  dogMessage: string;
  showStars: boolean;
}

export const MOOD_THEMES: Record<Mood, MoodTheme> = {
  morning: {
    mood: "morning",
    title: "Rise & Bloom ☀️",
    greeting: "Good morning — a fresh album awaits you.",
    accent: "#ff9dc6",
    accentSoft: "#ffe3f1",
    gradient: "linear-gradient(135deg, #ffe3f1 0%, #fff7ef 55%, #ffe8b8 100%)",
    dogMessage: "morning cuddle! 🌷",
    showStars: false,
  },
  midday: {
    mood: "midday",
    title: "Midday Bloom 🌤️",
    greeting: "You're mid-album — keep the rhythm, you're doing beautifully.",
    accent: "#8fc9a4",
    accentSoft: "#d6f5e3",
    gradient: "linear-gradient(135deg, #e9e3ff 0%, #ecf7ff 55%, #d6f5e3 100%)",
    dogMessage: "one more track — you've got this ✨",
    showStars: false,
  },
  evening: {
    mood: "evening",
    title: "Evening Release 🌙",
    greeting: "Time to release today's album.",
    accent: "#a58cf0",
    accentSoft: "#e3d9ff",
    gradient: "linear-gradient(135deg, #c9b8ff 0%, #d5c1ff 45%, #f0d0ff 100%)",
    dogMessage: "sweet night, friend 🌙",
    showStars: true,
  },
};

export function completionPct(blocks: { status: BlockStatus }[]): number {
  const tracked = blocks.length;
  if (!tracked) return 0;
  const score = blocks.reduce((s, b) => {
    if (b.status === "done") return s + 1;
    if (b.status === "half") return s + 0.5;
    if (b.status === "partial") return s + 0.25;
    return s;
  }, 0);
  return Math.round((score / tracked) * 100);
}

export function xpFor(status: BlockStatus, base: number): number {
  switch (status) {
    case "done":
      return base;
    case "half":
      return Math.round(base / 2);
    case "partial":
      return Math.round(base / 4);
    case "skip":
    case "pending":
    default:
      return 0;
  }
}

export function levelFor(xp: number) {
  if (xp >= 150) return { label: "Radiant", emoji: "🌟", color: "#f5c542" };
  if (xp >= 50) return { label: "Bloom", emoji: "🌸", color: "#ff9dc6" };
  return { label: "Sprout", emoji: "🌱", color: "#8fdcaf" };
}

export function computeStreak(datesWithCompletion: string[], todayIso: string): number {
  const set = new Set(datesWithCompletion);
  let streak = 0;
  const cursor = new Date(todayIso);
  // If today has no completion yet, streak counts back starting from yesterday.
  if (!set.has(todayIso)) cursor.setDate(cursor.getDate() - 1);
  while (true) {
    const iso = cursor.toISOString().slice(0, 10);
    if (set.has(iso)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
}
