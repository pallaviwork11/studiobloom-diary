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

export function prettyDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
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
