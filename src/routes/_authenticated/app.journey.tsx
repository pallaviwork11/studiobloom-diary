import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type DayRow,
  MONTHS_LONG,
  WEEKDAY_LETTERS,
  heatColor,
  isEveningReleaseOpen,
  isoFromDate,
  last7Days,
  longestStreak,
  monthGrid,
  prettyDate,
  todayISO,
} from "@/lib/studio-bloom";
import { FloatingDecor } from "@/components/FloatingDecor";
import { PrimaryNav } from "@/components/PrimaryNav";
import { EveningReviewFlow } from "@/components/EveningReviewFlow";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";


export const Route = createFileRoute("/_authenticated/app/journey")({
  head: () => ({
    meta: [
      { title: "🌷 Journey — Studio Bloom" },
      { name: "description", content: "Your bloom history: last week's rhythm and this month's tender heatmap." },
      { property: "og:title", content: "🌷 Journey — Studio Bloom" },
      { property: "og:description", content: "See every album you've released, day by day." },
    ],
  }),
  component: JourneyPage,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center text-sm text-destructive">{error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-8 text-center">Nothing here yet 🌱</div>
  ),
});

const WEEKDAY_LABELS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TRACKING_START = "2026-07-11";

function JourneyPage() {
  const today = todayISO();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [eveningUnlocked, setEveningUnlocked] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    setEveningUnlocked(isEveningReleaseOpen(new Date().getHours()));
  }, []);

  const daysQ = useQuery({
    queryKey: ["days", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("days" as never)
        .select("date, released, xp_total, completion_pct, streak, note")
        .order("date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as DayRow[];
    },
  });

  const days: DayRow[] = daysQ.data ?? [];
  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);

  const currentStreak = useMemo(() => {
    let s = 0;
    const cursor = new Date(now);
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const iso = isoFromDate(cursor);
      const row = byDate.get(iso);
      if (row && row.completion_pct >= 40) {
        s++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (iso === today) {
        cursor.setDate(cursor.getDate() - 1);
        const iso2 = isoFromDate(cursor);
        const r2 = byDate.get(iso2);
        if (!r2 || r2.completion_pct < 40) break;
      } else break;
    }
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [byDate, today]);

  const longest = useMemo(() => longestStreak(days), [days]);

  const monthAvg = useMemo(() => {
    const inMonth = days.filter((d) => {
      const [y, m] = d.date.split("-").map(Number);
      return y === viewYear && m - 1 === viewMonth;
    });
    if (inMonth.length === 0) return 0;
    return Math.round(
      inMonth.reduce((s, d) => s + d.completion_pct, 0) / inMonth.length,
    );
  }, [days, viewYear, viewMonth]);

  const week = useMemo(() => last7Days(today), [today]);
  const grid = useMemo(() => monthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  return (
    <>
      <FloatingDecor />
      <main className="min-h-screen px-4 pb-28 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto w-full max-w-[1100px]">
          <PrimaryNav
            current="journey"
            eveningUnlocked={eveningUnlocked}
            onEveningClick={() => eveningUnlocked && setReviewOpen(true)}
          />

          <div className="mx-auto max-w-2xl">
          <header className="mt-10 text-center animate-hero-in">

            <h1 className="text-3xl font-bold text-[color:var(--color-magic)] sm:text-5xl">
              Your bloom journey
            </h1>
            <p className="mt-3 text-sm text-[color:var(--color-muted-foreground)] sm:text-base">
              Every album you've released, tenderly recorded.
            </p>
          </header>

          {/* Summary */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            <SummaryStat
              label="Current streak"
              value={`🌸 ${currentStreak}`}
              bg="linear-gradient(135deg,#ffe3f1,#ff9dc6)"
            />
            <SummaryStat
              label="Longest streak"
              value={`✨ ${longest}`}
              bg="linear-gradient(135deg,#fff2c2,#ffd88a)"
            />
            <SummaryStat
              label={`${MONTHS_LONG[viewMonth]} avg`}
              value={`${monthAvg}%`}
              bg="linear-gradient(135deg,#e9e3ff,#c9b8ff)"
            />
          </div>

          {/* Weekly strip */}
          <section className="mt-10">
            <h2 className="text-center text-xs font-bold uppercase tracking-widest text-[color:var(--color-blush-deep)]">
              🌼 This week
            </h2>
            <div className="mt-4 grid grid-cols-7 gap-2 sm:gap-3">
              {week.map((iso) => {
                const row = byDate.get(iso);
                const pct = row?.completion_pct ?? 0;
                const isToday = iso === today;
                const [y, m, d] = iso.split("-").map(Number);
                const jsDay = new Date(y, m - 1, d).getDay(); // 0=Sun
                const letter = WEEKDAY_LETTERS[(jsDay + 6) % 7];
                const dayLabel = WEEKDAY_LABELS_LONG[(jsDay + 6) % 7];
                return (
                  <Popover key={iso}>
                    <PopoverTrigger asChild>
                      <button
                        aria-label={`${dayLabel} ${prettyDate(iso)} — ${pct}% complete${row ? `, ${row.xp_total} XP` : ""}`}
                        className={`relative flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-1 py-2 text-[color:var(--color-magic)] shadow-[0_10px_20px_-14px_rgba(120,80,200,0.4)] transition hover:scale-105 ${
                          isToday ? "ring-2 ring-white ring-offset-2 ring-offset-transparent" : ""
                        }`}
                        style={{ background: heatColor(pct) }}
                      >
                        <span className="text-[11px] font-bold uppercase opacity-70">{letter}</span>
                        <span className="mt-0.5 text-lg font-bold">{d}</span>
                        <span className="mt-0.5 text-[10px] font-bold opacity-80">
                          {row ? `${pct}%` : "—"}
                        </span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 pointer-events-auto">
                      <DayPopover iso={iso} row={row} />
                    </PopoverContent>
                  </Popover>
                );
              })}
            </div>
          </section>

          {/* Monthly heatmap */}
          <section className="mt-12">
            <div className="flex items-center justify-between">
              <button
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/70 text-lg text-[color:var(--color-magic)] shadow-sm backdrop-blur transition hover:scale-105"
              >
                ‹
              </button>
              <h2 className="text-lg font-bold text-[color:var(--color-magic)] sm:text-xl">
                {MONTHS_LONG[viewMonth]} {viewYear}
              </h2>
              <button
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/70 text-lg text-[color:var(--color-magic)] shadow-sm backdrop-blur transition hover:scale-105"
              >
                ›
              </button>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
              {WEEKDAY_LETTERS.map((l, i) => (
                <div key={i} className="text-center text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
                  {l}
                </div>
              ))}
              {grid.flat().map((iso, i) => {
                if (!iso) return <div key={i} aria-hidden />;
                const row = byDate.get(iso);
                const pct = row?.completion_pct ?? 0;
                const isToday = iso === today;
                const isFuture = iso > today;
                const isBeforeStart = iso < TRACKING_START;
                const hasData = !!row;
                const [, , d] = iso.split("-").map(Number);

                // Non-interactive cells: before tracking started, or future.
                if (isBeforeStart || isFuture) {
                  return (
                    <div
                      key={iso}
                      aria-label={`${prettyDate(iso)} — ${isBeforeStart ? "before tracking started" : "future"}`}
                      className="flex aspect-square items-center justify-center rounded-lg text-[11px] font-bold text-[color:var(--color-muted-foreground)]/60 sm:rounded-xl sm:text-xs"
                      style={{ background: "rgba(230, 226, 240, 0.28)" }}
                    >
                      {d}
                    </div>
                  );
                }

                // Empty (no album yet) — soft outlined circle-ish cell with date visible.
                if (!hasData) {
                  return (
                    <div
                      key={iso}
                      aria-label={`${prettyDate(iso)} — no album yet`}
                      className={`flex aspect-square items-center justify-center rounded-lg border border-white/70 bg-white/50 text-[11px] font-bold text-[color:var(--color-magic)]/70 sm:rounded-xl sm:text-xs ${
                        isToday ? "ring-2 ring-[color:var(--color-magic)] ring-offset-1 ring-offset-transparent" : ""
                      }`}
                    >
                      {d}
                    </div>
                  );
                }

                // Released day — tinted, tappable.
                return (
                  <Popover key={iso}>
                    <PopoverTrigger asChild>
                      <button
                        aria-label={`${prettyDate(iso)} — ${pct}% complete, ${row.xp_total} XP`}
                        className={`aspect-square rounded-lg text-[10px] font-bold shadow-sm transition hover:scale-105 sm:rounded-xl sm:text-xs ${
                          isToday ? "ring-2 ring-[color:var(--color-magic)] ring-offset-1 ring-offset-transparent" : ""
                        }`}
                        style={{ background: heatColor(pct), color: "var(--color-magic)" }}
                      >
                        <div className="flex h-full flex-col items-center justify-center">
                          <span className="leading-none">{d}</span>
                          <span className="mt-0.5 text-[8px] opacity-80 sm:text-[9px]">
                            {pct}%
                          </span>
                        </div>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 pointer-events-auto">
                      <DayPopover iso={iso} row={row} />
                    </PopoverContent>
                  </Popover>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="h-4 w-4 rounded-md border border-white/70 bg-white/60"
                />
                Empty
              </span>
              <span className="flex items-center gap-1">
                <span>Low</span>
                {[10, 40, 70, 100].map((v) => (
                  <span
                    key={v}
                    className="h-4 w-5 rounded-md shadow-sm"
                    style={{ background: heatColor(v) }}
                    aria-hidden
                  />
                ))}
                <span>High</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="h-4 w-4 rounded-md"
                  style={{ background: "rgba(230, 226, 240, 0.28)" }}
                />
                Off-journey
              </span>
            </div>
          </section>

          {daysQ.isLoading && (
            <div className="mt-8 text-center text-sm text-[color:var(--color-muted-foreground)]">
              🌱 Gathering your journey…
            </div>
          )}
          </div>
        </div>
      </main>
      {reviewOpen && <EveningReviewFlow onClose={() => setReviewOpen(false)} />}
    </>
  );
}


function SummaryStat({ label, value, bg }: { label: string; value: string; bg: string }) {
  return (
    <div className="rounded-2xl px-2 py-3 text-center shadow-[var(--shadow-soft)]" style={{ background: bg }}>
      <div className="text-base font-bold text-[color:var(--color-magic)] sm:text-lg">{value}</div>
      <div className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-magic)]/70">
        {label}
      </div>
    </div>
  );
}

function DayPopover({ iso, row }: { iso: string; row: DayRow | undefined }) {
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-widest text-[color:var(--color-blush-deep)]">
        {prettyDate(iso)}
      </div>
      {row ? (
        <>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <span className="font-bold text-[color:var(--color-magic)]">✨ {row.xp_total} XP</span>
            <span className="text-[color:var(--color-muted-foreground)]">·</span>
            <span className="font-bold">{row.completion_pct}%</span>
          </div>
          {row.note && (
            <p className="mt-2 font-warm-serif text-[13px] italic leading-snug text-[color:var(--color-foreground)]">
              {row.note}
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm italic text-[color:var(--color-muted-foreground)]">
          No album released this day yet.
        </p>
      )}
    </div>
  );
}
