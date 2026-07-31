import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type BlockStatus,
  type Mood,
  MOOD_THEMES,
  completionPct,
  moodForHour,
  prettyDate,
  todayISO,
  xpFor,
} from "@/lib/studio-bloom";
import { FloatingDecor } from "@/components/FloatingDecor";
import { TopBar } from "@/components/TopBar";
import { TrackCard } from "@/components/TrackCard";
import { ProgressRing } from "@/components/ProgressRing";
import { JourneyMiniPreview } from "@/components/JourneyMiniPreview";
import { DogMascot } from "@/components/DogMascot";
import {
  GiftCallout,
  ManifestationCard,
} from "@/components/ManifestationCard";
import heroFlower from "@/assets/clay-flower-hero.webp";

export const Route = createFileRoute("/")({
  ssr: false,
  component: DemoLanding,
});

const SAMPLE_BLOCKS: Block[] = [
  {
    id: "demo-1",
    date: todayISO(),
    title: "Morning stretch & tea",
    emoji: "🍵",
    color: "blush",
    start_time: "07:30",
    end_time: "08:00",
    music_url: "https://open.spotify.com/",
    status: "done",
    xp: 10,
    is_tracked: true,
    created_at: "",
  },
  {
    id: "demo-2",
    date: todayISO(),
    title: "Deep work — design pass",
    emoji: "🎨",
    color: "lilac",
    start_time: "09:30",
    end_time: "11:30",
    music_url: null,
    status: "half",
    xp: 20,
    is_tracked: true,
    created_at: "",
  },
  {
    id: "demo-3",
    date: todayISO(),
    title: "Sunny walk in the park",
    emoji: "🌼",
    color: "mint",
    start_time: "13:00",
    end_time: "13:45",
    music_url: null,
    status: "pending",
    xp: 10,
    is_tracked: true,
    created_at: "",
  },
  {
    id: "demo-4",
    date: todayISO(),
    title: "Journal a tiny wish",
    emoji: "📓",
    color: "cream",
    start_time: "20:00",
    end_time: "20:20",
    music_url: null,
    status: "pending",
    xp: 10,
    is_tracked: true,
    created_at: "",
  },
];

function DemoLanding() {
  const navigate = useNavigate();
  const today = todayISO();
  const [mood, setMood] = useState<Mood | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  // Demo is stateless: every visitor loads a fresh copy of SAMPLE_BLOCKS.
  // Nothing here writes to the database or persists between reloads.
  const [blocks, setBlocks] = useState<Block[]>(() =>
    SAMPLE_BLOCKS.map((b) => ({ ...b })),
  );
  const [bounceKey, setBounceKey] = useState(0);
  const [giftOpen, setGiftOpen] = useState(false);

  useEffect(() => {
    setMood(moodForHour(new Date().getHours()));
    supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
  }, []);

  const totalXp = useMemo(
    () => blocks.reduce((sum, b) => sum + xpFor(b.status, b.xp), 0),
    [blocks],
  );
  const pct = useMemo(() => completionPct(blocks), [blocks]);
  const theme = mood ? MOOD_THEMES[mood] : null;

  const setStatus = (id: string, status: BlockStatus) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    if (status === "done") setBounceKey((k) => k + 1);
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

      <main className="min-h-screen px-5 pb-20 pt-6 sm:px-8 sm:pt-10">
        <div className="mx-auto w-full max-w-[1120px]">
          {/* Demo banner + sign-in */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/70 bg-white/70 px-4 py-2 shadow-[var(--shadow-soft)] backdrop-blur">
            <div className="flex items-center gap-2 text-xs font-bold text-[color:var(--color-magic)]">
              <span className="rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)] px-2 py-0.5 text-white">
                DEMO
              </span>
              <span className="text-[color:var(--color-muted-foreground)]">
                sample data · read-only preview
              </span>
            </div>
            {signedIn ? (
              <Link
                to="/app"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)] px-4 text-xs font-bold text-white shadow-sm transition hover:scale-[0.98] active:scale-[0.96]"
              >
                Open my album →
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate({ to: "/auth" })}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)] px-4 text-xs font-bold text-white shadow-sm transition hover:scale-[0.98] active:scale-[0.96]"
                >
                  Sign in ✨
                </button>
              </div>
            )}
          </div>

          <TopBar xp={totalXp} streak={3} />

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
            <div className="min-w-0 space-y-8">
              <header>
                {theme && (
                  <div key={theme.mood} className="animate-hero-in">
                    <div
                      className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest shadow-sm backdrop-blur"
                      style={{ color: theme.accent }}
                    >
                      <span>🎧</span> Studio Bloom · Demo
                    </div>
                    <h1 className="mt-5 text-3xl font-bold leading-tight text-[color:var(--color-magic)] sm:text-5xl">
                      {theme.title}
                    </h1>
                    <p className="mt-3 text-sm text-[color:var(--color-muted-foreground)] sm:text-base">
                      {prettyDate(today)}
                    </p>
                    <p className="mt-2 text-sm text-[color:var(--color-foreground)]/80 sm:text-base">
                      Explore the design with sample tracks. Sign in to make it yours. 🌸
                    </p>
                  </div>
                )}
              </header>

              {theme && (
                <div className="animate-hero-in">
                  <div className="flex items-center gap-6 rounded-[24px] border border-white/70 bg-white/70 px-6 py-6 shadow-[var(--shadow-soft)] backdrop-blur">
                    <ProgressRing
                      pct={pct}
                      color={theme.accent}
                      label={`Demo completion ${pct} percent`}
                    />
                    <div className="min-w-0">
                      <div className="text-base font-bold leading-snug text-[color:var(--color-magic)] sm:text-lg">
                        {pct}% recorded
                      </div>
                      <div className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
                        a peek at your future rhythm 🌤️
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  onClick={() => navigate({ to: "/auth" })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.03] active:scale-[0.97]"
                >
                  ＋ Sign in to add real tracks
                </button>
              </div>

              <section className="rounded-[24px] border border-white/70 bg-white/40 p-5 shadow-[var(--shadow-soft)] backdrop-blur sm:p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
                    Demo · sample data
                  </div>
                </div>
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
                <div className="space-y-4">
                  {blocks.map((b) => (
                    <TrackCard
                      key={b.id}
                      block={b}
                      onStatus={(status) => setStatus(b.id, status)}
                      onDelete={() => {
                        /* demo: no-op */
                      }}
                    />
                  ))}
                </div>
                <p className="mt-5 text-center text-xs text-[color:var(--color-muted-foreground)]">
                  Changes here don't save — this is just a preview 🌸
                </p>
              </section>

              <footer className="pt-4 text-xs text-[color:var(--color-muted-foreground)]">
                made with 💜 · every task is a track
              </footer>
            </div>

            <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
              <GiftCallout onClick={() => setGiftOpen(true)} />
              <div className="rounded-[24px] border border-white/70 bg-white/70 p-6 text-center shadow-[var(--shadow-soft)] backdrop-blur">
                <div className="text-3xl">🔒</div>
                <h2 className="mt-2 font-serif text-lg font-semibold text-[color:var(--color-magic)]">
                  Your own private album
                </h2>
                <p className="mt-1 text-xs text-[color:var(--color-muted-foreground)]">
                  Sign in to save real tracks, keep your streak, and unlock the
                  Evening Release ritual. Only you can see your data.
                </p>
                <button
                  onClick={() => navigate({ to: "/auth" })}
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)] px-4 text-sm font-bold text-white shadow-sm transition hover:scale-[0.99] active:scale-[0.97]"
                >
                  Sign in ✨
                </button>
                <p className="mt-2 text-[10px] text-[color:var(--color-muted-foreground)]">
                  Google or email · strong password required
                </p>
              </div>
              <JourneyMiniPreview />
            </aside>
          </div>
        </div>
      </main>

      <DogMascot bounceKey={bounceKey} mood={mood} />
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
    </>
  );
}
