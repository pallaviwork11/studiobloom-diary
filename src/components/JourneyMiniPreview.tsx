import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type DayRow,
  WEEKDAY_LETTERS,
  heatColor,
  last7Days,
  monthGrid,
  todayISO,
} from "@/lib/studio-bloom";

const TRACKING_START = "2026-07-11";

export function JourneyMiniPreview() {
  const today = todayISO();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const daysQ = useQuery({
    queryKey: ["days", "mini"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("days" as never)
        .select("date, completion_pct, xp_total")
        .order("date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Pick<
        DayRow,
        "date" | "completion_pct" | "xp_total"
      >[];
    },
  });

  const rows = daysQ.data ?? [];
  const byDate = useMemo(() => new Map(rows.map((d) => [d.date, d])), [rows]);
  const week = useMemo(() => last7Days(today), [today]);
  const grid = useMemo(() => monthGrid(year, month), [year, month]);

  return (
    <section
      aria-label="Journey preview"
      className="rounded-[24px] border border-white/70 bg-white/70 p-5 shadow-[var(--shadow-soft)] backdrop-blur"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-[color:var(--color-blush-deep)]">
          🌷 Your Journey
        </h2>
      </div>

      {/* Weekly strip */}
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {week.map((iso) => {
          const row = byDate.get(iso);
          const pct = row?.completion_pct ?? 0;
          const isToday = iso === today;
          const [y, m, d] = iso.split("-").map(Number);
          const jsDay = new Date(y, m - 1, d).getDay();
          const letter = WEEKDAY_LETTERS[(jsDay + 6) % 7];
          return (
            <div
              key={iso}
              aria-label={`${iso}, ${pct}% complete`}
              className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 py-1 text-[color:var(--color-magic)] shadow-[0_6px_14px_-10px_rgba(120,80,200,0.4)] ${
                isToday ? "ring-2 ring-white ring-offset-1 ring-offset-transparent" : ""
              }`}
              style={{ background: heatColor(pct) }}
            >
              <span className="text-[9px] font-bold uppercase opacity-70">
                {letter}
              </span>
              <span className="text-[13px] font-bold leading-none">{d}</span>
            </div>
          );
        })}
      </div>

      {/* Mini month heatmap */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
          <span>This month</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAY_LETTERS.map((l, i) => (
            <div
              key={`h-${i}`}
              className="text-center text-[8px] font-bold uppercase tracking-widest text-[color:var(--color-muted-foreground)]/70"
            >
              {l}
            </div>
          ))}
          {grid.flat().map((iso, i) => {
            if (!iso) return <div key={i} aria-hidden className="aspect-square" />;
            const row = byDate.get(iso);
            const pct = row?.completion_pct ?? 0;
            const isToday = iso === today;
            const isFuture = iso > today;
            const isBeforeStart = iso < TRACKING_START;
            const [, , d] = iso.split("-").map(Number);

            if (isBeforeStart || isFuture) {
              return (
                <div
                  key={iso}
                  aria-label={`${iso} — ${isBeforeStart ? "before tracking" : "future"}`}
                  className="flex aspect-square items-center justify-center rounded-md text-[9px] font-bold text-[color:var(--color-muted-foreground)]/60"
                  style={{ background: "rgba(230, 226, 240, 0.28)" }}
                >
                  {d}
                </div>
              );
            }

            if (!row) {
              return (
                <div
                  key={iso}
                  aria-label={`${iso} — no album yet`}
                  className={`flex aspect-square items-center justify-center rounded-md border border-white/70 bg-white/50 text-[9px] font-bold text-[color:var(--color-magic)]/70 ${
                    isToday ? "ring-2 ring-[color:var(--color-magic)] ring-offset-1 ring-offset-transparent" : ""
                  }`}
                >
                  {d}
                </div>
              );
            }

            return (
              <div
                key={iso}
                aria-label={`${iso} ${pct}%`}
                className={`flex aspect-square items-center justify-center rounded-md text-[9px] font-bold text-[color:var(--color-magic)] shadow-sm ${
                  isToday ? "ring-2 ring-[color:var(--color-magic)] ring-offset-1 ring-offset-transparent" : ""
                }`}
                style={{ background: heatColor(pct) }}
                title={`${pct}%`}
              >
                {d}
              </div>
            );
          })}
        </div>
      </div>

      <Link
        to="/app/journey"
        className="mt-4 flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-white/70 px-3 py-2 text-xs font-bold text-[color:var(--color-magic)] shadow-sm transition hover:scale-[1.02]"
      >
        View full Journey →
      </Link>
    </section>
  );
}
