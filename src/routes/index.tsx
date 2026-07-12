import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type BlockStatus,
  computeStreak,
  prettyDate,
  todayISO,
  xpFor,
} from "@/lib/studio-bloom";
import { FloatingDecor } from "@/components/FloatingDecor";
import { DogMascot } from "@/components/DogMascot";
import { TopBar } from "@/components/TopBar";
import { TrackCard } from "@/components/TrackCard";
import { AddTrackDialog, type NewTrack } from "@/components/AddTrackDialog";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const qc = useQueryClient();
  const today = todayISO();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);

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

  return (
    <>
      <FloatingDecor />
      <DogMascot bounceKey={bounceKey} />

      <main className="min-h-screen px-4 pb-32 pt-6 sm:pt-10">
        <div className="mx-auto max-w-3xl">
          <TopBar xp={totalXp} streak={streakQ.data ?? 0} />

          <header className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[color:var(--color-magic)] shadow-sm backdrop-blur">
              <span>🎧</span> Studio Bloom
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-[color:var(--color-magic)] sm:text-5xl">
              Today's Album
              <span className="mt-1 block text-lg font-medium text-[color:var(--color-muted-foreground)] sm:text-2xl">
                🌸 {prettyDate(today)} 🌸
              </span>
            </h1>
            {blocks.length > 0 && (
              <p className="mt-3 text-sm text-[color:var(--color-muted-foreground)]">
                {doneCount} of {blocks.length} tracks finished — keep blooming ✨
              </p>
            )}
          </header>

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => setDialogOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 active:scale-95"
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
    </>
  );
}
