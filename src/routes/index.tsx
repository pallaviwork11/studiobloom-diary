import { createFileRoute, Link } from "@tanstack/react-router";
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
import { ManifestationCard, GiftFloatingButton, GiftCallout } from "@/components/ManifestationCard";
import { EveningReviewFlow } from "@/components/EveningReviewFlow";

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






function Index() {
  const qc = useQueryClient();
  const today = todayISO();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);
  const [mood, setMood] = useState<Mood | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftOpenedOnce, setGiftOpenedOnce] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Detect local mood after mount to avoid SSR/timezone hydration mismatch.
  useEffect(() => {
    const m = moodForHour(new Date().getHours());
    setMood(m);
    if (m === "morning") {
      try {
        const key = `bloom.gift.shown.${todayISO()}`;
        if (!sessionStorage.getItem(key)) {
          setGiftOpen(true);
          setGiftOpenedOnce(true);
          sessionStorage.setItem(key, "1");
        }
      } catch {
        setGiftOpen(true);
      }
    }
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
        <div className="mx-auto max-w-2xl">
          <TopBar xp={totalXp} streak={streakQ.data ?? 0} />
          <div className="mt-4 flex justify-center">
            <Link
              to="/journey"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white/60 px-4 py-1.5 text-xs font-bold text-[color:var(--color-magic)] shadow-sm backdrop-blur transition hover:scale-105"
            >
              🌷 Journey
            </Link>
          </div>

          <header className="mt-14 text-center sm:mt-20">
            {theme ? (
              <div key={theme.mood} className="animate-hero-in">
                <div
                  className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest shadow-sm backdrop-blur"
                  style={{ color: theme.accent }}
                >
                  <span>🎧</span> Studio Bloom
                </div>
                <h1 className="mt-6 text-3xl font-bold leading-tight text-[color:var(--color-magic)] sm:text-5xl">
                  {theme.title}
                </h1>
                <p className="mt-4 text-sm text-[color:var(--color-muted-foreground)] sm:text-base">
                  {prettyDate(today)}
                </p>
                <p className="mt-2 text-sm text-[color:var(--color-foreground)]/75 sm:text-base">
                  {theme.greeting}
                </p>
              </div>
            ) : (
              <div className="h-32" />
            )}
          </header>

          {/* Mood-specific hero widget */}
          {theme?.mood === "midday" && (
            <div className="mt-10 flex justify-center animate-hero-in sm:mt-12">
              <div className="flex w-full max-w-sm items-center gap-6 rounded-[28px] border border-white/70 bg-white/70 px-7 py-6 shadow-[var(--shadow-soft)] backdrop-blur">
                <ProgressRing
                  pct={pct}
                  color={theme.accent}
                  label={`Today's completion ${pct} percent`}
                />
                <div className="text-left">
                  <div className="text-base font-bold leading-snug text-[color:var(--color-magic)]">
                    Mid-album
                  </div>
                  <div className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                    keep the rhythm 🌤️
                  </div>
                </div>
              </div>
            </div>
          )}

          {theme?.mood === "midday" && (
            <div className="mt-6 flex justify-center animate-hero-in">
              <div
                className="inline-flex max-w-sm items-center gap-2 rounded-full border border-white/70 bg-white/50 px-4 py-2 text-xs font-bold text-[color:var(--color-muted-foreground)] shadow-sm backdrop-blur"
                aria-label="Evening Release locked until 9 PM"
              >
                🌙 Evening Release unlocks at 9 PM — keep going 💫
              </div>
            </div>
          )}

          {theme?.mood === "evening" && (
            <div className="mt-10 flex justify-center animate-hero-in sm:mt-12">
              <button
                onClick={() => setReviewOpen(true)}
                aria-label="Start evening review"
                className="min-h-[52px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#a58cf0] via-[#c9a8ff] to-[#f0d0ff] px-7 py-3 text-base font-bold text-white shadow-[0_16px_40px_-12px_rgba(120,80,200,0.6)] transition hover:scale-105 active:scale-95"
              >
                🌙 Start Evening Review
              </button>
            </div>
          )}


          <GiftCallout
            onClick={() => {
              setGiftOpen(true);
              setGiftOpenedOnce(true);
            }}
          />

          <div className="mt-8 flex justify-center sm:mt-10">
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
      {giftOpenedOnce && !giftOpen && (
        <GiftFloatingButton onClick={() => setGiftOpen(true)} />
      )}
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
      {reviewOpen && (
        <EveningReviewFlow onClose={() => setReviewOpen(false)} />
      )}


    </>
  );
}
