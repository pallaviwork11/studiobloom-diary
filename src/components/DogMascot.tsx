import { useEffect, useState } from "react";

export function DogMascot({
  bounceKey,
  moodMessage,
}: {
  bounceKey: number;
  moodMessage?: string;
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

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6">
      <div className="relative">
        {bubble && (
          <div
            className="pointer-events-none absolute -top-2 right-16 max-w-[140px] -translate-y-full rounded-2xl rounded-br-sm border border-[color:var(--color-blush-deep)]/30 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[color:var(--color-magic)] shadow-[var(--shadow-soft)] whitespace-nowrap"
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
          aria-label="Bloom the dog mascot"
        >
          <svg width="72" height="72" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="50" cy="90" rx="28" ry="4" fill="#c9b8ff" opacity="0.4" />
            <ellipse cx="24" cy="38" rx="12" ry="18" fill="#e8b48a" transform="rotate(-18 24 38)" />
            <ellipse cx="76" cy="38" rx="12" ry="18" fill="#e8b48a" transform="rotate(18 76 38)" />
            <ellipse cx="24" cy="42" rx="6" ry="10" fill="#f7cfae" transform="rotate(-18 24 42)" />
            <ellipse cx="76" cy="42" rx="6" ry="10" fill="#f7cfae" transform="rotate(18 76 42)" />
            <circle cx="50" cy="50" r="30" fill="#ffe0c4" />
            <circle cx="30" cy="60" r="6" fill="#ffb8d6" opacity="0.7" />
            <circle cx="70" cy="60" r="6" fill="#ffb8d6" opacity="0.7" />
            {bouncing ? (
              <>
                <path d="M36 48 Q40 44 44 48" stroke="#3d2b5a" strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d="M56 48 Q60 44 64 48" stroke="#3d2b5a" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="40" cy="50" r="3.5" fill="#3d2b5a" />
                <circle cx="60" cy="50" r="3.5" fill="#3d2b5a" />
                <circle cx="41" cy="49" r="1.2" fill="#fff" />
                <circle cx="61" cy="49" r="1.2" fill="#fff" />
              </>
            )}
            <ellipse cx="50" cy="60" rx="3" ry="2.2" fill="#3d2b5a" />
            <path d="M50 62 Q46 66 43 64" stroke="#3d2b5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M50 62 Q54 66 57 64" stroke="#3d2b5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <g transform="translate(20 22)">
              <circle cx="0" cy="0" r="3" fill="#ff9dc6" />
              <circle cx="3.5" cy="-2" r="3" fill="#ff9dc6" />
              <circle cx="-3.5" cy="-2" r="3" fill="#ff9dc6" />
              <circle cx="2" cy="3" r="3" fill="#ff9dc6" />
              <circle cx="-2" cy="3" r="3" fill="#ff9dc6" />
              <circle cx="0" cy="0" r="1.5" fill="#fff2c2" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

