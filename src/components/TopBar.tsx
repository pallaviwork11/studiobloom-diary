import { levelFor } from "@/lib/studio-bloom";

export function TopBar({ xp, streak }: { xp: number; streak: number }) {
  const level = levelFor(xp);
  const next = xp < 50 ? 50 : xp < 150 ? 150 : xp;
  const progress = xp >= 150 ? 100 : (xp / next) * 100;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/60 bg-white/70 px-5 py-4 shadow-[var(--shadow-soft)] backdrop-blur">
      <div className="flex items-center gap-3">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full text-2xl shadow-inner"
          style={{ background: `radial-gradient(circle at 30% 30%, ${level.color}55, ${level.color}22)` }}
        >
          {level.emoji}
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
            Level
          </div>
          <div className="text-lg font-bold text-[color:var(--color-magic)]">
            {level.label}
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-[160px]">
        <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[color:var(--color-muted-foreground)]">
          <span>✨ {xp} XP today</span>
          {xp < 150 && <span>→ {next}</span>}
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-[color:var(--color-lilac)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #c9b8ff, #ff9dc6, #fff2c2)",
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-[color:var(--color-blush)] px-4 py-2 shadow-sm">
        <span className="text-lg">🌸</span>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[color:var(--color-magic)]">
            streak
          </div>
          <div className="text-sm font-bold text-[color:var(--color-magic)]">
            {streak} day{streak === 1 ? "" : "s"}
          </div>
        </div>
      </div>
    </div>
  );
}
