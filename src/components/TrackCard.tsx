import { useRef, useState } from "react";
import type { Block, BlockStatus } from "@/lib/studio-bloom";
import { colorHex, colorRing, xpFor } from "@/lib/studio-bloom";
import { celebrateTrackDone } from "@/lib/confetti";

const STATUS_BUTTONS: { key: BlockStatus; emoji: string; label: string }[] = [
  { key: "done", emoji: "✅", label: "Done" },
  { key: "half", emoji: "🌗", label: "50%" },
  { key: "partial", emoji: "🟡", label: "Partial" },
  { key: "skip", emoji: "⏭️", label: "Skip" },
];

export function TrackCard({
  block,
  onStatus,
  onDelete,
}: {
  block: Block;
  onStatus: (status: BlockStatus) => void;
  onDelete: () => void;
}) {
  const [sparkKey, setSparkKey] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bg = colorHex(block.color);
  const ring = colorRing(block.color);
  const isDone = block.status === "done";
  const wasDone = block.status === "done";
  const isSet = block.status !== "pending";

  const handleClick = (s: BlockStatus) => {
    // Toggle: tapping the same status again clears it back to pending.
    const next: BlockStatus = block.status === s ? "pending" : s;
    onStatus(next);
    if (next === "done" && !wasDone) {
      setSparkKey((k) => k + 1);
      const el = rootRef.current;
      if (el) {
        const r = el.getBoundingClientRect();
        celebrateTrackDone({
          x: (r.left + r.width / 2) / window.innerWidth,
          y: (r.top + r.height / 2) / window.innerHeight,
        });
      } else {
        celebrateTrackDone();
      }
    }
  };

  const timeRange =
    block.start_time && block.end_time
      ? `${block.start_time} – ${block.end_time}`
      : block.start_time || block.end_time || "anytime";

  return (
    <div
      ref={rootRef}
      className={`group relative overflow-hidden rounded-[24px] border border-white/70 p-5 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-10px_rgba(180,150,220,0.5)] ${
        isDone ? "animate-glow" : ""
      } ${isSet && !isDone ? "opacity-90" : ""}`}
      style={{
        background: `linear-gradient(135deg, ${bg} 0%, #ffffff 130%)`,
        boxShadow: isDone
          ? `0 0 32px ${ring}88, 0 10px 30px -10px ${ring}66`
          : undefined,
      }}
    >
      {/* Sparkle burst on done */}
      {sparkKey > 0 && (
        <div key={sparkKey} className="pointer-events-none absolute inset-0">
          {["✨", "💖", "🌟", "🌸", "⭐"].map((s, i) => (
            <span
              key={i}
              className="absolute text-2xl animate-sparkle"
              style={{
                top: `${15 + (i % 3) * 30}%`,
                left: `${10 + i * 18}%`,
                animationDelay: `${i * 0.08}s`,
              }}
            >
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-3xl shadow-inner"
            style={{ boxShadow: `inset 0 0 0 2px ${ring}55` }}
          >
            {block.emoji}
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold leading-tight text-[color:var(--color-foreground)]">
              {block.title}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[color:var(--color-muted-foreground)]">
              <span>⏰ {timeRange}</span>
              {block.music_url && (
                <a
                  href={block.music_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold text-[color:var(--color-magic)] shadow-sm transition hover:scale-105"
                >
                  ▶ music
                </a>
              )}
              <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold">
                +{xpFor(block.status, block.xp)}/{block.xp} XP
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 rounded-full bg-white/80 px-2 py-1 text-xs text-[color:var(--color-muted-foreground)] transition hover:text-destructive"
          aria-label="Delete track"
        >
          ✕
        </button>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {STATUS_BUTTONS.map((btn) => {
          const active = block.status === btn.key;
          return (
            <button
              key={btn.key}
              onClick={() => handleClick(btn.key)}
              className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-xs font-semibold transition-all active:scale-95 ${
                active
                  ? "bg-white text-[color:var(--color-magic)] shadow-md scale-105"
                  : "bg-white/50 text-[color:var(--color-muted-foreground)] hover:bg-white/80 hover:scale-105"
              }`}
              style={active ? { boxShadow: `0 0 0 2px ${ring}, 0 6px 14px -6px ${ring}88` } : {}}
            >
              <span className={`text-lg leading-none ${active ? "animate-wiggle" : ""}`}>
                {btn.emoji}
              </span>
              <span className="mt-1">{btn.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
