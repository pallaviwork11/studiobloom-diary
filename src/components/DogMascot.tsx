import { useEffect, useState } from "react";
import wave from "@/assets/clay-dog-wave.png";
import cheer from "@/assets/clay-dog-cheer.png";
import think from "@/assets/clay-dog-think.png";
import sleep from "@/assets/clay-dog-sleep.png";
import type { Mood } from "@/lib/studio-bloom";

const POSES: Record<Mood, string> = {
  morning: wave,
  midday: think,
  evening: sleep,
};

const DEFAULT_MESSAGES: Record<Mood, string> = {
  morning: "Good morning! Let's bloom ☀️",
  midday: "Keep going — you've got this ✨",
  evening: "What a day… rest soon 🌙",
};

const CHEER_LINES = [
  "Wow, you're so cool! Great work 🎉",
  "Amazing! Look at you go 🌟",
  "That's my superstar! 💫",
  "Yay! Track recorded 🎉",
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

export function DogMascot({
  bounceKey,
  mood,
}: {
  bounceKey: number;
  /** Kept for backwards compatibility; ignored in favour of time-based defaults. */
  moodMessage?: string;
  mood?: Mood | null;
}) {
  const [cheering, setCheering] = useState(false);
  const [cheerLine, setCheerLine] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (bounceKey === 0) return;
    const line = CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)];
    setCheerLine(line);
    setCheering(true);
    const t = setTimeout(() => {
      setCheering(false);
      setCheerLine(null);
    }, 60000);
    return () => clearTimeout(t);
  }, [bounceKey]);

  const activeMood: Mood = mood ?? "morning";
  const pose = cheering ? cheer : POSES[activeMood];
  const bubble = cheerLine ?? DEFAULT_MESSAGES[activeMood];

  const motionClass = cheering
    ? reduced
      ? "animate-fade-in"
      : "animate-bounce-soft"
    : "animate-float-slow";

  return (
    <div className="pointer-events-none fixed bottom-3 right-3 z-30 sm:bottom-5 sm:right-5">
      <div className="relative">
        {bubble && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute -top-2 right-[96px] max-w-[220px] -translate-y-full rounded-2xl rounded-br-sm border border-[color:var(--color-blush-deep)]/30 bg-white/95 px-3.5 py-1.5 text-[13px] font-semibold text-[color:var(--color-magic)] shadow-[var(--shadow-soft)] whitespace-nowrap sm:right-[112px] sm:max-w-[260px] sm:px-4 sm:py-2 sm:text-[14px]"
          >
            {bubble}
            <span
              aria-hidden
              className="absolute -bottom-1 right-3 h-2.5 w-2.5 rotate-45 border-b border-r border-[color:var(--color-blush-deep)]/30 bg-white/95"
            />
          </div>
        )}
        <div
          className={`relative select-none ${motionClass}`}
          aria-label="Bloom the clay dog mascot"
        >
          <img
            src={pose}
            alt=""
            aria-hidden
            width={168}
            height={168}
            className="h-[128px] w-[128px] sm:h-[168px] sm:w-[168px]"
            style={{ filter: "drop-shadow(0 14px 26px rgba(180,150,220,0.5))" }}
          />
        </div>
      </div>
    </div>
  );
}
