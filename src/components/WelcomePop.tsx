import { useEffect, useState } from "react";
import { sparkleBurst, prefersReducedMotion } from "@/lib/confetti";
import type { Mood } from "@/lib/studio-bloom";

const LINES: Record<Mood, string[]> = {
  morning: [
    "Good morning, sunbeam ☀️ let's make today sing.",
    "Fresh page, fresh melody 🌷 you've got this.",
    "Rise & bloom — a soft, bright day awaits.",
  ],
  midday: [
    "Keep going — you're doing great 🌤️",
    "Mid-album magic — one track at a time 💫",
    "Steady heart, gentle rhythm. You're on beat 🌸",
  ],
  evening: [
    "Look how much you did today 🌙",
    "Soft landing — time to release the album ✨",
    "Every tiny track counted. Proud of you 🌷",
  ],
};

const KEY = "bloom.welcome.shown";

export function WelcomePop({ mood }: { mood: Mood | null }) {
  const [line, setLine] = useState<string | null>(null);

  useEffect(() => {
    if (!mood) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch { /* ignore */ }

    const options = LINES[mood];
    const chosen = options[Math.floor(Math.random() * options.length)];

    // Wait a beat after mount so hero animation lands first.
    const t = setTimeout(() => {
      setLine(chosen);
      if (!prefersReducedMotion()) sparkleBurst();
      // Auto-dismiss.
      setTimeout(() => setLine(null), 3800);
    }, 550);
    return () => clearTimeout(t);
  }, [mood]);

  if (!line) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-6 z-40 -translate-x-1/2 sm:top-10"
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-5 py-2.5 text-sm font-bold text-[color:var(--color-magic)] shadow-[0_18px_40px_-14px_rgba(180,150,220,0.7)] backdrop-blur animate-welcome-pop">
        <span aria-hidden>✨</span>
        <span className="max-w-[75vw] truncate sm:max-w-md">{line}</span>
      </div>
    </div>
  );
}
