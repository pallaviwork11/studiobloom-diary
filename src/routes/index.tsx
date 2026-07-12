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
  isEveningReleaseOpen,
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
import { PrimaryNav } from "@/components/PrimaryNav";
import { JourneyMiniPreview } from "@/components/JourneyMiniPreview";
import { EveningReleaseCard } from "@/components/EveningReleaseCard";
import { AmbientSound } from "@/components/AmbientSound";
import { WelcomePop } from "@/components/WelcomePop";

export const Route = createFileRoute("/")({
  component: Index,
});

function Stars() {
  const stars = [
    { top: "8%", left: "6%", size: 10, delay: "0s" },
    { top: "14%", right: "8%", size: 8, delay: "0.5s" },
    { bottom: "14%", left: "7%", size: 9, delay: "1s" },
    { bottom: "10%", right: "9%", size: 11, delay: "0.8s" },
  ] as const;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-twinkle text-white/80"
          style={{
            top: (s as { top?: string }).top,
            left: (s as { left?: string }).left,
            right: (s as { right?: string }).right,
            bottom: (s as { bottom?: string }).bottom,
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
  const [eveningUnlocked, setEveningUnlocked] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftOpenedOnce, setGiftOpenedOnce] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    const h = new Date().getHours();
    setMood(moodForHour(h));
    setEveningUnlocked(isEveningReleaseOpen(h));
    if (moodForHour(h) === "morning") {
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

  const handleEveningClick = () => {
    if (eveningUnlocked) setReviewOpen(true);
  };

  return (
    <>
      {theme && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-20 transition-opacity duration-700"
          style={{ background: theme.gradient }}
        />
      )}
      <FloatingDecor />
      {theme?.showStars && <Stars />}
      <DogMascot bounceKey={bounceKey} moodMessage={theme?.dogMessage} mood={mood} />

      <main className="min-h-screen px-4 pb-28 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto w-full max-w-[1100px]">
          <TopBar xp={totalXp} streak={streakQ.data ?? 0} />
          <PrimaryNav
            current="today"
            eveningUnlocked={eveningUnlocked}
            onEveningClick={handleEveningClick}
          />

          <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
            {/* Main column */}
            <div className="min-w-0">
              <header className="text-center">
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

              {theme && (
                <div className="mt-8 flex justify-center animate-hero-in">
                  <div className="flex w-full max-w-sm items-center gap-6 rounded-[28px] border border-white/70 bg-white/70 px-7 py-6 shadow-[var(--shadow-soft)] backdrop-blur">
                    <ProgressRing
                      pct={pct}
                      color={theme.accent}
                      label={`Today's completion ${pct} percent`}
                    />
                    <div className="text-left">
                      <div className="text-base font-bold leading-snug text-[color:var(--color-magic)]">
                        {pct}% recorded
                      </div>
                      <div className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                        keep the rhythm 🌤️
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex justify-center">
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

            {/* Sidebar */}
            <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
              <GiftCallout
                onClick={() => {
                  setGiftOpen(true);
                  setGiftOpenedOnce(true);
                }}
              />
              <JourneyMiniPreview />
              <EveningReleaseCard
                unlocked={eveningUnlocked}
                onStart={handleEveningClick}
              />
            </aside>
          </div>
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
      <AmbientSound />
      <WelcomePop mood={mood} />
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
      {reviewOpen && (
        <EveningReviewFlow onClose={() => setReviewOpen(false)} />
      )}
    </>
  );
}
