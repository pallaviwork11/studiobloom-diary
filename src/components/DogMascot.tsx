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

export function DogMascot({
  bounceKey,
  moodMessage,
  mood,
}: {
  bounceKey: number;
  moodMessage?: string;
  mood?: Mood | null;
}) {
  const [bouncing, setBouncing] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);

  useEffect(() => {
    if (bounceKey === 0) return;
    setBouncing(true);
    const phrases = ["yay!", "so proud!", "woof! 🌸", "sparkle!", "you bloom!"];
    setSpeech(phrases[Math.floor(Math.random() * phrases.length)]);
    const t1 = setTimeout(() => setBouncing(false), 900);
    const t2 = setTimeout(() => setSpeech(null), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [bounceKey]);

  const bubble = speech ?? moodMessage;
  const pose = bouncing ? cheer : mood ? POSES[mood] : wave;

  return (
    <div className="pointer-events-none fixed bottom-3 right-3 z-30 sm:bottom-5 sm:right-5">
      <div className="relative">
        {bubble && (
          <div
            className="pointer-events-none absolute -top-1 right-[68px] max-w-[160px] -translate-y-full rounded-2xl rounded-br-sm border border-[color:var(--color-blush-deep)]/30 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[color:var(--color-magic)] shadow-[var(--shadow-soft)] whitespace-nowrap"
          >
            {bubble}
            <span
              aria-hidden
              className="absolute -bottom-1 right-3 h-2 w-2 rotate-45 border-b border-r border-[color:var(--color-blush-deep)]/30 bg-white/95"
            />
          </div>
        )}
        <div
          className={`relative select-none ${bouncing ? "animate-bounce-soft" : "animate-float-slow"}`}
          aria-label="Bloom the clay dog mascot"
        >
          <img
            src={pose}
            alt=""
            aria-hidden
            width={96}
            height={96}
            className="h-[92px] w-[92px] sm:h-[104px] sm:w-[104px]"
            style={{ filter: "drop-shadow(0 10px 20px rgba(180,150,220,0.45))" }}
          />
        </div>
      </div>
    </div>
  );
}
