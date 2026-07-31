import { useEffect, useState } from "react";
import wave from "@/assets/clay-dog-wave.webp";
import cheer from "@/assets/clay-dog-cheer.webp";
import think from "@/assets/clay-dog-think.webp";
import sleep from "@/assets/clay-dog-sleep.webp";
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

const SPOTLIGHT_LINES = [
  "Hi! You're doing amazing today 🌸",
  "Deep breath — I believe in you ✨",
  "One tiny bloom at a time 🌷",
  "You're my favorite human 💖",
  "Sending sparkles your way 💫",
  "Proud of you, always 🐾",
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
  const [spotlight, setSpotlight] = useState<string | null>(null);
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

  useEffect(() => {
    if (!spotlight) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSpotlight(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [spotlight]);

  const activeMood: Mood = mood ?? "morning";
  const pose = cheering ? cheer : POSES[activeMood];
  const bubble = cheerLine ?? DEFAULT_MESSAGES[activeMood];

  const motionClass = cheering
    ? reduced
      ? "animate-fade-in"
      : "animate-bounce-soft"
    : "animate-float-slow";

  const openSpotlight = () => {
    const line =
      SPOTLIGHT_LINES[Math.floor(Math.random() * SPOTLIGHT_LINES.length)];
    setSpotlight(line);
  };

  return (
    <>
      <div className="pointer-events-none fixed bottom-3 right-3 z-30 sm:bottom-5 sm:right-5">
        <div className="relative">
          {bubble && !spotlight && (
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
          <button
            type="button"
            onClick={openSpotlight}
            aria-label="Play with Bloom the mascot"
            className={`pointer-events-auto relative select-none rounded-full outline-none transition-transform focus-visible:ring-4 focus-visible:ring-[color:var(--color-lilac-deep)]/40 hover:scale-105 active:scale-95 ${
              spotlight ? "opacity-0" : motionClass
            }`}
          >
            <img
              src={pose}
              alt=""
              aria-hidden
              width={168}
              height={168}
              fetchPriority="high"
              decoding="async"
              className="h-[128px] w-[128px] sm:h-[168px] sm:w-[168px]"
              style={{
                filter: "drop-shadow(0 14px 26px rgba(180,150,220,0.5))",
              }}
              draggable={false}
            />
          </button>
        </div>
      </div>

      {spotlight && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bloom the mascot"
          onClick={() => setSpotlight(null)}
          className={`fixed inset-0 z-[60] flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,227,241,0.55),rgba(60,40,90,0.55))] backdrop-blur-sm ${
            reduced ? "animate-fade-in" : "animate-fade-in"
          }`}
          style={{ animationDuration: "300ms" }}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={(e) => {
              e.stopPropagation();
              setSpotlight(null);
            }}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-lg font-bold text-[color:var(--color-magic)] shadow-[var(--shadow-soft)] transition hover:scale-110"
          >
            ✕
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-none absolute left-1/2 top-[calc(50%-190px)] w-[min(92vw,360px)] -translate-x-1/2 whitespace-normal break-words rounded-3xl border border-white/70 bg-white/95 px-5 py-3 text-center text-[15px] font-semibold leading-snug text-[color:var(--color-magic)] shadow-[var(--shadow-soft)] sm:top-[calc(50%-230px)] sm:text-[16px]"
            style={{
              animation: reduced
                ? "fade-in 300ms ease-out both"
                : "gift-in 500ms cubic-bezier(0.34,1.56,0.64,1) 120ms both",
            }}
          >
            {spotlight}
          </div>

          <div
            className={`pointer-events-none absolute left-1/2 top-1/2 ${
              reduced ? "animate-fade-in" : "animate-spotlight-in"
            }`}
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <div
              className={reduced ? "" : "animate-spotlight-wiggle"}
              style={{ transformOrigin: "50% 90%" }}
            >
              <img
                src={cheering ? cheer : POSES[activeMood]}
                alt="Bloom the clay dog mascot"
                width={320}
                height={320}
                draggable={false}
                className="h-[240px] w-[240px] sm:h-[320px] sm:w-[320px]"
                style={{
                  filter: "drop-shadow(0 30px 50px rgba(180,150,220,0.6))",
                }}
              />
            </div>
          </div>

          <p className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium text-white/90">
            tap anywhere to close
          </p>
        </div>
      )}
    </>
  );
}
