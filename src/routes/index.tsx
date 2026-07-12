import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type BlockStatus,
  type Mood,
  MOOD_THEMES,
  completionPct,
  computeStreak,
  moodForHour,
  prettyDate,
  todayISO,
  xpFor,
} from "@/lib/studio-bloom";
import { FloatingDecor } from "@/components/FloatingDecor";
import { DogMascot } from "@/components/DogMascot";
import { TopBar } from "@/components/TopBar";
import { TrackCard } from "@/components/TrackCard";
import { AddTrackDialog, type NewTrack } from "@/components/AddTrackDialog";
import { ProgressRing } from "@/components/ProgressRing";

export const Route = createFileRoute("/")({
  component: Index,
});

function Stars() {
  const stars: Array<{ top?: string; left?: string; right?: string; bottom?: string; size: number; delay: string }> = [
    { top: "8%", left: "6%", size: 10, delay: "0s" },
    { top: "14%", right: "8%", size: 8, delay: "0.5s" },
    { bottom: "14%", left: "7%", size: 9, delay: "1s" },
    { bottom: "10%", right: "9%", size: 11, delay: "0.8s" },
  ];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-twinkle text-white/80"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
            fontSize: s.size,
            animationDelay: s.delay,
            textShadow: "0 0 6px rgba(255,255,255,0.9)",
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}


function ManifestationCard({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[color:var(--color-magic)]/20 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[28px] border border-white/70 bg-gradient-to-br from-white via-[color:var(--color-blush)] to-[color:var(--color-butter)] p-7 text-center shadow-[0_30px_60px_-20px_rgba(180,150,220,0.6)] animate-hero-in"
      >
        <div className="text-5xl animate-float-slow inline-block">🎁</div>
        <h2 className="mt-3 text-2xl font-bold text-[color:var(--color-magic)]">
          A little morning gift 🌷
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-foreground)]">
          Today, you plant a seed.
          <br />
          Water it with tiny wins.
          <br />
          Watch it <span className="font-bold text-[color:var(--color-blush-deep)]">bloom</span>. ✨
        </p>
        <button
          onClick={onClose}
          className="mt-6 min-h-[44px] w-full rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95"
        >
          ✨ Begin today's album
        </button>
      </div>
    </div>
  );
}

function EveningReview({
  blocks,
  totalXp,
  pct,
  onClose,
}: {
  blocks: Block[];
  totalXp: number;
  pct: number;
  onClose: () => void;
}) {
  const done = blocks.filter((b) => b.status === "done");
  const missed = blocks.filter((b) => b.status === "skip" || b.status === "pending");
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[color:var(--color-magic)]/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[28px] border border-white/70 bg-white/95 p-6 shadow-[0_30px_60px_-20px_rgba(120,80,200,0.6)] animate-hero-in"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[color:var(--color-magic)]">
            🌙 Evening Release
          </h2>
          <button
            onClick={onClose}
            aria-label="Close review"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[color:var(--color-lilac)] px-3 hover:scale-105 transition"
          >
            ✕
          </button>
        </div>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Here's your album for tonight.
        </p>

        <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[color:var(--color-lilac)]/50 p-4">
          <ProgressRing pct={pct} color="#a58cf0" label={`Completion ${pct} percent`} size={80} />
          <div>
            <div className="text-2xl font-bold text-[color:var(--color-magic)]">
              ✨ {totalXp} XP
            </div>
            <div className="text-xs text-[color:var(--color-muted-foreground)]">
              {done.length} finished · {blocks.length} total
            </div>
          </div>
        </div>

        {done.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-blush-deep)]">
              ✅ You bloomed
            </div>
            <ul className="mt-1 space-y-1 text-sm">
              {done.map((b) => (
                <li key={b.id}>{b.emoji} {b.title}</li>
              ))}
            </ul>
          </div>
        )}
        {missed.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
              🌱 Seeds for tomorrow
            </div>
            <ul className="mt-1 space-y-1 text-sm text-[color:var(--color-muted-foreground)]">
              {missed.map((b) => (
                <li key={b.id}>{b.emoji} {b.title}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-5 rounded-2xl bg-[color:var(--color-butter)]/60 p-3 text-center text-sm italic text-[color:var(--color-foreground)]">
          Rest well. Tomorrow, a fresh album. 🌙
        </p>
      </div>
    </div>
  );
}

function Index() {
  const qc = useQueryClient();
  const today = todayISO();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [mood, setMood] = useState<Mood | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Detect local mood after mount to avoid SSR/timezone hydration mismatch.
  useEffect(() => {
    const m = moodForHour(new Date().getHours());
    setMood(m);
    if (m === "morning") setGiftOpen(true);
  }, []);

  const todayQ = useQuery({
    queryKey: ["blocks", today],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blocks")
        .select("*")
        .eq("date", today)
        .order("start_time", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Block[];
    },
  });

  const streakQ = useQuery({
    queryKey: ["streak"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blocks")
        .select("date, status")
        .in("status", ["done", "half", "partial"]);
      if (error) throw error;
      const dates = Array.from(new Set((data ?? []).map((r: { date: string }) => r.date)));
      return computeStreak(dates, todayISO());
    },
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BlockStatus }) => {
      const { error } = await supabase.from("blocks").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["blocks", today] });
      qc.invalidateQueries({ queryKey: ["streak"] });
      if (vars.status === "done") setBounceKey((k) => k + 1);
    },
  });

  const addTrack = useMutation({
    mutationFn: async (t: NewTrack) => {
      const { error } = await supabase.from("blocks").insert({
        date: today,
        title: t.title,
        emoji: t.emoji,
        color: t.color,
        start_time: t.start_time || null,
        end_time: t.end_time || null,
        music_url: t.music_url || null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blocks", today] }),
  });

  const deleteTrack = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blocks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blocks", today] }),
  });

  const blocks = todayQ.data ?? [];
  const totalXp = useMemo(
    () => blocks.reduce((sum, b) => sum + xpFor(b.status, b.xp), 0),
    [blocks],
  );
  const doneCount = blocks.filter((b) => b.status === "done").length;
  const pct = useMemo(() => completionPct(blocks), [blocks]);
  const theme = mood ? MOOD_THEMES[mood] : null;

  return (
    <>
      {/* Time-aware background overlay */}
      {theme && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-20 transition-opacity duration-700"
          style={{ background: theme.gradient }}
        />
      )}
      <FloatingDecor />
      {theme?.showStars && <Stars />}
      <DogMascot bounceKey={bounceKey} moodMessage={theme?.dogMessage} />

      <main className="min-h-screen px-4 pb-32 pt-6 sm:pt-10">
        <div className="mx-auto max-w-3xl">
          <TopBar xp={totalXp} streak={streakQ.data ?? 0} />

          <header className="mt-8 text-center">
            {theme ? (
              <div key={theme.mood} className="animate-hero-in">
                <div
                  className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest shadow-sm backdrop-blur"
                  style={{ color: theme.accent }}
                >
                  <span>🎧</span> Studio Bloom
                </div>
                <h1 className="mt-4 text-3xl font-bold leading-tight text-[color:var(--color-magic)] sm:text-5xl">
                  {theme.title}
                  <span className="mt-1 block text-lg font-medium text-[color:var(--color-muted-foreground)] sm:text-2xl">
                    🌸 {prettyDate(today)} 🌸
                  </span>
                </h1>
                <p className="mt-3 text-sm text-[color:var(--color-foreground)]/80 sm:text-base">
                  {theme.greeting}
                </p>
                {blocks.length > 0 && (
                  <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                    {doneCount} of {blocks.length} tracks finished — keep blooming ✨
                  </p>
                )}
              </div>
            ) : (
              <div className="h-32" />
            )}
          </header>

          {/* Mood-specific hero widget */}
          {theme?.mood === "midday" && (
            <div className="mt-6 flex justify-center animate-hero-in">
              <div className="flex items-center gap-4 rounded-[24px] border border-white/70 bg-white/70 px-5 py-4 shadow-[var(--shadow-soft)] backdrop-blur">
                <ProgressRing
                  pct={pct}
                  color={theme.accent}
                  label={`Today's completion ${pct} percent`}
                />
                <div className="text-left">
                  <div className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-muted-foreground)]">
                    mid-album
                  </div>
                  <div className="text-base font-bold text-[color:var(--color-magic)]">
                    keep the rhythm 🌤️
                  </div>
                </div>
              </div>
            </div>
          )}

          {theme?.mood === "evening" && (
            <div className="mt-6 flex justify-center animate-hero-in">
              <button
                onClick={() => setReviewOpen(true)}
                aria-label="Start evening review"
                className="min-h-[52px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#a58cf0] via-[#c9a8ff] to-[#f0d0ff] px-7 py-3 text-base font-bold text-white shadow-[0_16px_40px_-12px_rgba(120,80,200,0.6)] transition hover:scale-105 active:scale-95"
              >
                🌙 Start Evening Review
              </button>
            </div>
          )}

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => setDialogOpen(true)}
              aria-label="Add a new track"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 active:scale-95"
            >
              ＋ Add track
            </button>
          </div>

          <section className="mt-8 space-y-4">
            {todayQ.isLoading && (
              <div className="rounded-[24px] bg-white/60 p-8 text-center text-[color:var(--color-muted-foreground)] shadow-[var(--shadow-soft)]">
                ✨ Gathering your tracks…
              </div>
            )}
            {todayQ.isError && (
              <div className="rounded-[24px] bg-white/80 p-6 text-center text-destructive shadow-[var(--shadow-soft)]">
                Couldn't load today's album. Please refresh.
              </div>
            )}
            {!todayQ.isLoading && blocks.length === 0 && (
              <div className="rounded-[24px] border border-white/70 bg-white/70 p-10 text-center shadow-[var(--shadow-soft)] backdrop-blur">
                <div className="text-6xl animate-float-slow inline-block">🌷</div>
                <h2 className="mt-3 text-xl font-bold text-[color:var(--color-magic)]">
                  A fresh, empty album
                </h2>
                <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                  Add your first track and start the day's little symphony.
                </p>
              </div>
            )}
            {blocks.map((b) => (
              <TrackCard
                key={b.id}
                block={b}
                onStatus={(status) => setStatus.mutate({ id: b.id, status })}
                onDelete={() => deleteTrack.mutate(b.id)}
              />
            ))}
          </section>

          <footer className="mt-10 text-center text-xs text-[color:var(--color-muted-foreground)]">
            made with 🌸 · every task is a track
          </footer>
        </div>
      </main>

      <AddTrackDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={(t) => addTrack.mutateAsync(t)}
      />
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
      {reviewOpen && (
        <EveningReview
          blocks={blocks}
          totalXp={totalXp}
          pct={pct}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </>
  );
}
