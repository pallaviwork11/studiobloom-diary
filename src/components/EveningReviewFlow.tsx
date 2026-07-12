import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { celebrateAlbumRelease } from "@/lib/confetti";
import { supabase } from "@/integrations/supabase/client";
import {
  type Block,
  type BlockStatus,
  completionPct,
  reviewTargetDate,
  shiftISO,
  summaryNoteFor,
  xpFor,
} from "@/lib/studio-bloom";
import { ManifestationCard } from "@/components/ManifestationCard";

interface Props {
  onClose: () => void;
}

const STATUS_BUTTONS: Array<{
  key: BlockStatus;
  label: string;
  emoji: string;
  bg: string;
}> = [
  { key: "done", label: "Done", emoji: "✅", bg: "linear-gradient(135deg,#c9f0d8,#8fdcaf)" },
  { key: "half", label: "50%", emoji: "🌗", bg: "linear-gradient(135deg,#e9e3ff,#c9b8ff)" },
  { key: "partial", label: "Partial", emoji: "🟡", bg: "linear-gradient(135deg,#fff2c2,#ffd88a)" },
  { key: "skip", label: "Skip", emoji: "⏭️", bg: "linear-gradient(135deg,#ffe3f1,#ff9dc6)" },
];

function Petals() {
  const petals = useMemo(
    () =>
      Array.from({ length: 22 }).map((_, i) => ({
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 1.6}s`,
        dur: `${5 + Math.random() * 4}s`,
        drift: `${-60 + Math.random() * 120}px`,
        rot: `${360 + Math.random() * 360}deg`,
        size: 16 + Math.random() * 16,
        glyph: ["🌸", "🌷", "🌼", "✿", "❁"][i % 5],
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="absolute animate-petal-fall"
          style={{
            left: p.left,
            top: 0,
            fontSize: p.size,
            animationDelay: p.delay,
            animationDuration: p.dur,
            // @ts-expect-error CSS var
            "--petal-x": p.drift,
            "--petal-r": p.rot,
          }}
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}

export function EveningReviewFlow({ onClose }: Props) {
  const qc = useQueryClient();
  const targetDate = useMemo(() => reviewTargetDate(new Date()), []);
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [stepKey, setStepKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [prevStreak, setPrevStreak] = useState(0);
  const [giftOpen, setGiftOpen] = useState(false);
  const savedRef = useRef(false);

  // Load tracked blocks for the attributed date + yesterday's streak.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const yIso = shiftISO(targetDate, -1);
      const [{ data: bData, error: bErr }, { data: yData, error: yErr }] = await Promise.all([
        supabase
          .from("blocks")
          .select("*")
          .eq("date", targetDate)
          .eq("is_tracked", true)
          .order("start_time", { ascending: true, nullsFirst: false })
          .order("created_at", { ascending: true }),
        supabase.from("days" as never).select("streak, completion_pct").eq("date", yIso).maybeSingle(),
      ]);
      if (cancelled) return;
      if (bErr) console.error("[EveningReview] blocks fetch failed", bErr);
      if (yErr) console.error("[EveningReview] previous day fetch failed", yErr);
      setBlocks((bData ?? []) as Block[]);
      setPrevStreak((yData as { streak?: number } | null)?.streak ?? 0);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [targetDate]);

  const total = blocks?.length ?? 0;
  const current = blocks && stepIdx < total ? blocks[stepIdx] : null;

  async function pick(status: BlockStatus) {
    if (!current) return;
    // Optimistic update
    setBlocks((prev) => prev?.map((b) => (b.id === current.id ? { ...b, status } : b)) ?? prev);
    supabase
      .from("blocks")
      .update({ status })
      .eq("id", current.id)
      .then(({ error }) => { if (error) console.error("[EveningReview] status save failed", error); });
    // Slide to next
    if (stepIdx + 1 < total) {
      setStepIdx((i) => i + 1);
      setStepKey((k) => k + 1);
    } else {
      // brief pause then finish
      setTimeout(() => setFinished(true), 250);
    }
  }

  // Compute stats from current blocks after all steps have been chosen.
  const stats = useMemo(() => {
    const list = blocks ?? [];
    const xp = list.reduce((s, b) => s + xpFor(b.status, b.xp), 0);
    const pct = completionPct(list);
    const doneCount = list.filter((b) => b.status === "done").length;
    const streak = pct >= 40 ? prevStreak + 1 : 0;
    const note = summaryNoteFor(doneCount, list.length, pct);
    return { xp, pct, doneCount, streak, note };
  }, [blocks, prevStreak]);

  // Confetti + save on celebration mount
  useEffect(() => {
    if (!finished || savedRef.current) return;
    savedRef.current = true;
    setSaving(true);

    // Confetti burst in pastel colors (respects reduced motion).
    celebrateAlbumRelease();

    (async () => {
      const { error } = await supabase.from("days" as never).upsert({
        date: targetDate,
        released: true,
        xp_total: stats.xp,
        completion_pct: stats.pct,
        streak: stats.streak,
        note: stats.note,
      } as never, { onConflict: "user_id,date" } as never);
      if (error) console.error("[EveningReview] day upsert failed", error);
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: ["days"] });
      qc.invalidateQueries({ queryKey: ["blocks", targetDate] });
      setSaving(false);
    })();
  }, [finished, stats, targetDate, qc]);

  // -------- render --------
  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-[color:var(--color-magic)]/40 backdrop-blur-md">
      {finished && <Petals />}
      <div className="relative flex w-full max-w-lg flex-col p-4 sm:p-6">
        <button
          onClick={onClose}
          aria-label="Close evening review"
          className="absolute right-4 top-4 z-50 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/80 text-lg text-[color:var(--color-magic)] shadow-md transition hover:scale-105 active:scale-95"
        >
          ✕
        </button>

        {loading ? (
          <div className="mt-24 rounded-[28px] bg-white/85 p-8 text-center shadow-[var(--shadow-soft)]">
            <div className="text-4xl animate-float-slow inline-block">🌙</div>
            <p className="mt-3 text-[color:var(--color-muted-foreground)]">
              Gathering tonight's album…
            </p>
          </div>
        ) : total === 0 ? (
          <div className="mt-24 rounded-[28px] bg-white/90 p-8 text-center shadow-[var(--shadow-soft)]">
            <div className="text-5xl">🌸</div>
            <h2 className="mt-3 text-xl font-bold text-[color:var(--color-magic)]">
              Nothing to review yet
            </h2>
            <p className="mt-2 text-sm text-[color:var(--color-muted-foreground)]">
              Add some tracks tomorrow and we'll release the album together.
            </p>
            <button
              onClick={onClose}
              className="mt-6 min-h-[44px] rounded-full bg-gradient-to-r from-[#a58cf0] to-[#f0d0ff] px-6 py-2.5 text-sm font-bold text-white shadow-lg"
            >
              Sweet dreams 🌙
            </button>
          </div>
        ) : finished ? (
          <Celebration
            stats={stats}
            saving={saving}
            onGift={() => setGiftOpen(true)}
            onClose={onClose}
          />
        ) : (
          <StepScreen
            current={current!}
            stepIdx={stepIdx}
            total={total}
            stepKey={stepKey}
            onPick={pick}
          />
        )}
      </div>
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
    </div>
  );
}

function StepScreen({
  current,
  stepIdx,
  total,
  stepKey,
  onPick,
}: {
  current: Block;
  stepIdx: number;
  total: number;
  stepKey: number;
  onPick: (s: BlockStatus) => void;
}) {
  return (
    <div className="mt-12 flex flex-1 flex-col">
      {/* dots */}
      <div className="flex justify-center gap-2" aria-label={`step ${stepIdx + 1} of ${total}`}>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === stepIdx
                ? "w-6 bg-white"
                : i < stepIdx
                  ? "w-2 bg-white/80"
                  : "w-2 bg-white/30"
            }`}
          />
        ))}
      </div>
      <div className="mt-2 text-center text-[11px] font-bold uppercase tracking-widest text-white/85">
        Track {stepIdx + 1} of {total}
      </div>

      <div
        key={stepKey}
        className="mt-6 rounded-[28px] border border-white/70 bg-white/95 p-7 text-center shadow-[0_30px_60px_-20px_rgba(120,80,200,0.55)] animate-slide-in-r"
      >
        <div className="text-6xl leading-none">{current.emoji}</div>
        <h3 className="mt-4 text-2xl font-bold text-[color:var(--color-magic)]">
          {current.title}
        </h3>
        {(current.start_time || current.end_time) && (
          <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
            {current.start_time ?? "—"} · {current.end_time ?? "—"}
          </p>
        )}

        <div className="mt-7 grid grid-cols-2 gap-3">
          {STATUS_BUTTONS.map((b) => (
            <button
              key={b.key}
              onClick={() => onPick(b.key)}
              aria-label={`Mark ${current.title} as ${b.label}`}
              className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl px-3 py-3 text-sm font-bold text-[color:var(--color-magic)] shadow-md transition hover:scale-[1.03] active:scale-95"
              style={{ background: b.bg }}
            >
              <span className="text-xl">{b.emoji}</span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-xs italic text-white/85">
        A gentle pass through tonight's tracks 🌙
      </p>
    </div>
  );
}

function Celebration({
  stats,
  saving,
  onGift,
  onClose,
}: {
  stats: { xp: number; pct: number; doneCount: number; streak: number; note: string };
  saving: boolean;
  onGift: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative z-30 mt-16 rounded-[28px] border border-white/70 bg-white/95 p-7 text-center shadow-[0_30px_60px_-20px_rgba(120,80,200,0.55)] animate-hero-in">
      <img
        src={new URL("../assets/clay-album.png", import.meta.url).href}
        alt=""
        aria-hidden
        width={128}
        height={128}
        className="inline-block h-32 w-32 animate-float-slow drop-shadow-[0_12px_24px_rgba(180,150,220,0.45)]"
      />
      <h2 className="mt-3 text-3xl font-bold text-[color:var(--color-magic)]">
        Album Released!
      </h2>
      <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
        Tonight's tracks are pressed and stored. ✨
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <Stat label="XP" value={`✨ ${stats.xp}`} bg="linear-gradient(135deg,#fff2c2,#ffd88a)" />
        <Stat label="Complete" value={`${stats.pct}%`} bg="linear-gradient(135deg,#e9e3ff,#c9b8ff)" />
        <Stat label="Streak" value={`🌸 ${stats.streak}`} bg="linear-gradient(135deg,#ffe3f1,#ff9dc6)" />
      </div>

      <p className="mt-5 font-warm-serif text-[17px] leading-[1.55] text-[color:var(--color-foreground)]">
        {stats.note}
      </p>

      <div className="mt-6 flex flex-col gap-2">
        <button
          onClick={onGift}
          className="min-h-[48px] rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95"
        >
          🎁 A closing gift from the universe
        </button>
        <button
          onClick={onClose}
          className="min-h-[44px] rounded-full bg-white px-6 py-2 text-sm font-semibold text-[color:var(--color-magic)] transition hover:bg-white/80 active:scale-95"
        >
          Rest well 🌙
        </button>
      </div>

      {saving && (
        <div className="mt-3 text-[11px] uppercase tracking-widest text-[color:var(--color-muted-foreground)]">
          Saving your album…
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, bg }: { label: string; value: string; bg: string }) {
  return (
    <div
      className="rounded-2xl px-2 py-3 shadow-sm"
      style={{ background: bg }}
    >
      <div className="text-lg font-bold leading-tight text-[color:var(--color-magic)]">
        {value}
      </div>
      <div className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-magic)]/70">
        {label}
      </div>
    </div>
  );
}
