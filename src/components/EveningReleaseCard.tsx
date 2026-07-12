import { Moon, Lock } from "lucide-react";

export function EveningReleaseCard({
  unlocked,
  onStart,
}: {
  unlocked: boolean;
  onStart: () => void;
}) {
  if (unlocked) {
    return (
      <button
        onClick={onStart}
        aria-label="Start evening review"
        className="group relative block w-full overflow-hidden rounded-[24px] p-[2px] shadow-[0_16px_40px_-14px_rgba(120,80,200,0.55)] transition hover:scale-[1.01] focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--color-lilac-deep)]/60"
        style={{
          background:
            "linear-gradient(135deg, #a58cf0 0%, #c9a8ff 45%, #f0d0ff 100%)",
        }}
      >
        <div
          className="relative flex min-h-[112px] items-center gap-4 rounded-[22px] px-5 py-4 text-left"
          style={{
            background:
              "linear-gradient(135deg, #ede4ff 0%, #f4e6ff 55%, #ffe3f1 100%)",
          }}
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-inner">
            <Moon size={26} strokeWidth={2.2} className="text-[color:var(--color-magic)]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold leading-snug text-[color:var(--color-magic)]">
              🌙 Evening Release
            </div>
            <div className="mt-1 font-warm-serif text-[12px] italic leading-snug text-[color:var(--color-muted-foreground)]">
              time to release today's album
            </div>
          </div>
          <span
            aria-hidden
            className="text-[color:var(--color-magic)] transition group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </button>
    );
  }
  return (
    <div
      aria-label="Evening Release locked — unlocks at 9 PM"
      className="relative block w-full rounded-[24px] border border-white/70 bg-white/60 p-5 shadow-[var(--shadow-soft)] backdrop-blur"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--color-lilac)]/60 shadow-inner">
          <Lock size={22} strokeWidth={2.2} className="text-[color:var(--color-magic)]/70" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-bold leading-snug text-[color:var(--color-magic)]">
            🌙 Evening Release
          </div>
          <div className="mt-1 font-warm-serif text-[12px] italic leading-snug text-[color:var(--color-muted-foreground)]">
            unlocks at 9 PM — keep going until then 💫
          </div>
        </div>
      </div>
    </div>
  );
}
