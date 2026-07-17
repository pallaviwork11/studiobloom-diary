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

// Background gradient is locked to the morning peachy-cream-white look at
// every hour. Only greetings, accents, and mascot messages shift by mood.
const MORNING_GRADIENT =
  "linear-gradient(135deg, #ffe3f1 0%, #fff7ef 55%, #ffe8b8 100%)";

export const MOOD_THEMES: Record<Mood, MoodTheme> = {
  morning: {
    mood: "morning",
    title: "Rise & Bloom ☀️",
    greeting: "Good morning — a fresh album awaits you.",
    accent: "#ff9dc6",
    accentSoft: "#ffe3f1",
    gradient: MORNING_GRADIENT,
    dogMessage: "morning cuddle! 🌷",
    showStars: false,
  },
  midday: {
    mood: "midday",
    title: "Midday Bloom 🌤️",
    greeting: "You're mid-album — keep the rhythm, you're doing beautifully.",
    accent: "#8fc9a4",
    accentSoft: "#d6f5e3",
    gradient: MORNING_GRADIENT,
    dogMessage: "one more track — you've got this ✨",
    showStars: false,
  },
  evening: {
    mood: "evening",
    title: "Evening Release 🌙",
    greeting: "Time to release today's album.",
    accent: "#a58cf0",
    accentSoft: "#e3d9ff",
    gradient: MORNING_GRADIENT,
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

export interface DayRow {
  date: string;
  released: boolean;
  xp_total: number;
  completion_pct: number;
  streak: number;
  note: string | null;
}

// Evening Release unlocks at 21:00 and remains open through 04:59 next morning.
// One-time override: fully open for the rest of 2026-07-12 (local time),
// regardless of hour. Normal 9 PM unlock resumes tomorrow.
const EVENING_OVERRIDE_DATE = "2026-07-12";
function localISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function isEveningReleaseOpen(hour: number, now: Date = new Date()): boolean {
  if (localISODate(now) === EVENING_OVERRIDE_DATE) return true;
  return hour >= 21 || hour < 5;
}

// If the review is completed after midnight (before 5 AM), attribute to
// yesterday — the day that just ended.
export function reviewTargetDate(now: Date = new Date()): string {
  const d = new Date(now);
  if (d.getHours() < 5) d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftISO(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function summaryNoteFor(done: number, dayIso: string = todayISO()): string {
  const bucket =
    done === 0
      ? {
          variants: [
            "Showing up is a bloom of its own — and you did. 🌱",
            "You gave today your gentle attention, and that matters. 🌷",
            "A quiet day still counts. Tomorrow's album opens with you. 💫",
            "Every day you tend to yourself is a win. 🌸",
          ],
        }
      : done <= 1
        ? {
            variants: [
              "You bloomed 1 beautiful track today — that's real momentum. So proud of you. ✨",
              "One win recorded. Look at everything you made happen today. 💫",
              "You showed up and finished 1 track — every one counts. Proud of you. 🌸",
              "A single bloom is still a bloom. Today was a yes. 🌼",
            ],
          }
        : done <= 3
          ? {
              variants: [
                "You bloomed ${count} beautiful tracks today — that's real momentum. So proud of you. ✨",
                "${count} wins recorded. Look at everything you made happen today. 💫",
                "You showed up and finished ${count} tracks — every one counts. Proud of you. 🌸",
                "${count} little blooms today, and each one is worth celebrating. 🌼",
              ],
            }
          : done <= 5
            ? {
                variants: [
                  "You bloomed ${count} beautiful tracks today — that's real momentum. So proud of you. ✨",
                  "${count} wins recorded. Look at everything you made happen today. 💫",
                  "You showed up and finished ${count} tracks — every one counts. Proud of you. 🌸",
                  "What a bright album — ${count} tracks bloomed, and you led every one. 💗",
                ],
              }
            : {
                variants: [
                  "You bloomed ${count} beautiful tracks today — that's real momentum. So proud of you. ✨",
                  "${count} wins recorded. Look at everything you made happen today. 💫",
                  "You showed up and finished ${count} tracks — every one counts. Proud of you. 🌸",
                  "A magnificent album — ${count} tracks strong. You are unstoppable. 🌟",
                ],
              };
  const h = hashString(dayIso);
  const tpl = bucket.variants[h % bucket.variants.length];
  return tpl.replace(/\${count}/g, String(done));
}

// Soft scale for heatmap tint: pale gray → pink → warm gold at 100%.
export function heatColor(pct: number, isFuture = false): string {
  if (isFuture) return "rgba(230, 226, 240, 0.35)";
  if (pct <= 0) return "rgba(230, 226, 240, 0.7)"; // pale neutral
  const t = Math.min(1, pct / 100);
  // interpolate blush (#ffc4dc) → gold (#ffd88a)
  if (t < 0.5) {
    // pale-pink → blush
    const k = t / 0.5;
    const r = Math.round(255 * (1 - k) + 255 * k);
    const g = Math.round(228 * (1 - k) + 196 * k);
    const b = Math.round(241 * (1 - k) + 220 * k);
    return `rgb(${r}, ${g}, ${b})`;
  }
  const k = (t - 0.5) / 0.5;
  const r = Math.round(255 * (1 - k) + 255 * k);
  const g = Math.round(196 * (1 - k) + 216 * k);
  const b = Math.round(220 * (1 - k) + 138 * k);
  return `rgb(${r}, ${g}, ${b})`;
}

export const WEEKDAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"]; // Mon-first

export function isoFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Last 7 calendar days ending today, oldest → newest.
export function last7Days(todayIso: string): string[] {
  return Array.from({ length: 7 }).map((_, i) => shiftISO(todayIso, i - 6));
}

// Month grid (weeks × 7 cols), Monday-first. Fills leading/trailing with nulls.
export function monthGrid(year: number, month0: number): Array<Array<string | null>> {
  const first = new Date(year, month0, 1);
  const last = new Date(year, month0 + 1, 0);
  const daysInMonth = last.getDate();
  // JS: 0=Sun..6=Sat. Convert to Monday-first (0=Mon..6=Sun).
  const startCol = (first.getDay() + 6) % 7;
  const cells: Array<string | null> = [];
  for (let i = 0; i < startCol; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(isoFromDate(new Date(year, month0, d)));
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export function longestStreak(days: DayRow[]): number {
  const set = new Map(days.map((d) => [d.date, d]));
  const sorted = Array.from(set.keys()).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const iso of sorted) {
    const row = set.get(iso)!;
    const qualifies = row.completion_pct >= 40;
    if (!qualifies) { run = 0; prev = iso; continue; }
    if (prev && shiftISO(prev, 1) === iso) run += 1; else run = 1;
    if (run > best) best = run;
    prev = iso;
  }
  return best;
}

export const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
export const MONTHS_LONG = ["January","February","March","April","May","June","July","August","September","October","November","December"];
