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
import { SettingsPanel } from "@/components/SettingsPanel";
import heroFlower from "@/assets/clay-flower-hero.webp";

export const Route = createFileRoute("/_authenticated/app/")({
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
    const onTest = () => setReviewOpen(true);
    window.addEventListener("bloom:test-review", onTest);
    return () => window.removeEventListener("bloom:test-review", onTest);
  }, []);

  // Seed today's tracks for the logged-in user (skip any that already exist).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const SEED: Array<Omit<NewTrack, "music_url"> & { music_url?: string | null }> = [
        { emoji: "🌸", title: "Waxing", start_time: "09:15", end_time: "09:45", color: "blush" },
        { emoji: "🛁", title: "Bath", start_time: "09:45", end_time: "10:15", color: "sky" },
        { emoji: "🍳", title: "Breakfast", start_time: "10:15", end_time: "10:35", color: "peach" },
        { emoji: "🎯", title: "Applications — BOSS (aim ~20)", start_time: "10:35", end_time: "12:05", color: "lilac" },
        { emoji: "🎤", title: "Interview Prep — 9 Stories + HR Basics", start_time: "12:20", end_time: "13:50", color: "sky" },
        { emoji: "🍳", title: "Cooking for the day", start_time: "13:50", end_time: "14:50", color: "peach" },
        { emoji: "🌱", title: "Contra / Envato — Block 1", start_time: "14:50", end_time: "16:00", color: "mint" },
        { emoji: "🧘‍♀️", title: "Yoga Class", start_time: "16:00", end_time: "17:00", color: "lilac" },
        { emoji: "🎤", title: "Interview — Practice Out Loud", start_time: "17:30", end_time: "19:00", color: "sky" },
        { emoji: "🎙️", title: "Interview Mock with Claude", start_time: "20:00", end_time: "22:00", color: "blush" },
        { emoji: "🌱", title: "Contra / Envato — Block 3", start_time: "22:00", end_time: "23:00", color: "mint" },
      ];
      const SEED_TITLES = new Set(SEED.map((s) => s.title));

      // Clean up stale rows from earlier seed versions that ended up on today.
      const STALE_TITLES = [
        "Build Studio Bloom app",
        "Lunch",
        "Power Nap",
        "Interview — 9 Stories (BOSS)",
        "Dinner",
        "Interview — Basic HR / Interview Questions",
        "Interview — Practice All (out loud)",
      ].filter((t) => !SEED_TITLES.has(t));
      if (STALE_TITLES.length > 0) {
        await supabase
          .from("blocks")
          .delete()
          .eq("date", today)
          .in("title", STALE_TITLES);
      }

      const { data: existing, error } = await supabase
        .from("blocks")
        .select("title")
        .eq("date", today);
      if (error || cancelled) return;
      const have = new Set((existing ?? []).map((r: { title: string }) => r.title));
      const missing = SEED.filter((s) => !have.has(s.title));
      if (missing.length > 0) {
        const rows = missing.map((s) => ({
          date: today,
          title: s.title,
          emoji: s.emoji,
          color: s.color,
          start_time: s.start_time || null,
          end_time: s.end_time || null,
          music_url: null,
        }));
        const { error: insErr } = await supabase.from("blocks").insert(rows);
        if (insErr) {
          console.error("[Seed] insert failed", insErr);
          return;
        }
      }
      qc.invalidateQueries({ queryKey: ["blocks", today] });
    })();
    return () => { cancelled = true; };
  }, [today, qc]);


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
        .from("days")
        .select("date, completion_pct, released")
        .eq("released", true)
        .gte("completion_pct", 40);
      if (error) throw error;
      const dates = Array.from(
        new Set((data ?? []).map((r: { date: string }) => r.date)),
      );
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

      <main className="min-h-screen px-5 pb-28 pt-6 sm:px-8 sm:pb-16 sm:pt-10">
        <div className="mx-auto w-full max-w-[1120px]">
          <TopBar xp={totalXp} streak={streakQ.data ?? 0} />
          <PrimaryNav
            current="today"
            eveningUnlocked={eveningUnlocked}
            onEveningClick={handleEveningClick}
          />

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
            {/* Main column */}
            <div className="min-w-0 space-y-8">
              <header>
                {theme ? (
                  <div key={theme.mood} className="animate-hero-in">
                    <div
                      className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest shadow-sm backdrop-blur"
                      style={{ color: theme.accent }}
                    >
                      <span>🎧</span> Studio Bloom
                    </div>
                    <h1 className="mt-5 text-3xl font-bold leading-tight text-[color:var(--color-magic)] sm:text-5xl">
                      {theme.title}
                    </h1>
                    <p className="mt-3 text-sm text-[color:var(--color-muted-foreground)] sm:text-base">
                      {prettyDate(today)}
                    </p>
                    <p className="mt-2 text-sm text-[color:var(--color-foreground)]/80 sm:text-base">
                      {theme.greeting}
                    </p>
                  </div>
                ) : (
                  <div className="h-32" />
                )}
              </header>

              {theme && (
                <div className="animate-hero-in">
                  <div className="flex items-center gap-6 rounded-[24px] border border-white/70 bg-white/70 px-6 py-6 shadow-[var(--shadow-soft)] backdrop-blur">
                    <ProgressRing
                      pct={pct}
                      color={theme.accent}
                      label={`Today's completion ${pct} percent`}
                    />
                    <div className="min-w-0">
                      <div className="text-base font-bold leading-snug text-[color:var(--color-magic)] sm:text-lg">
                        {pct}% recorded
                      </div>
                      <div className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                        keep the rhythm 🌤️
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  onClick={() => setDialogOpen(true)}
                  aria-label="Add a new track"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.03] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-magic)]"
                >
                  ＋ Add track
                </button>
              </div>

              <section className="rounded-[24px] border border-white/70 bg-white/40 p-5 shadow-[var(--shadow-soft)] backdrop-blur sm:p-6">
                <div className="flex justify-center pb-5">
                  <img
                    src={heroFlower}
                    alt=""
                    aria-hidden
                    width={96}
                    height={96}
                    loading="lazy"
                    className="animate-float-slow drop-shadow-[0_10px_20px_rgba(180,150,220,0.28)]"
                    style={{ width: 96, height: 96 }}
                  />
                </div>

                {todayQ.isLoading && (
                  <div className="space-y-4">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="skeleton-shimmer h-24 w-full rounded-[24px] shadow-[var(--shadow-soft)]"
                      />
                    ))}
                  </div>
                )}
                {todayQ.isError && (
                  <div className="rounded-[24px] bg-white/80 p-6 text-center text-destructive shadow-[var(--shadow-soft)]">
                    Couldn't load today's album. Please refresh.
                  </div>
                )}
                {!todayQ.isLoading && blocks.length === 0 && (
                  <div className="py-6 text-center">
                    <h2 className="text-xl font-bold text-[color:var(--color-magic)]">
                      A fresh, empty album
                    </h2>
                    <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                      Add your first track and start the day's little symphony.
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  {blocks.map((b) => (
                    <TrackCard
                      key={b.id}
                      block={b}
                      onStatus={(status) => setStatus.mutate({ id: b.id, status })}
                      onDelete={() => deleteTrack.mutate(b.id)}
                    />
                  ))}
                </div>
              </section>

              <footer className="pt-4 text-xs text-[color:var(--color-muted-foreground)]">
                made with 💜 · every task is a track
              </footer>
            </div>

            {/* Sidebar */}
            <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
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
      <SettingsPanel />
      <WelcomePop mood={mood} />
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
      {reviewOpen && (
        <EveningReviewFlow onClose={() => setReviewOpen(false)} />
      )}
    </>
  );
}
