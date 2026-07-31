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
import dance1 from "@/assets/clay-dog-dance-1.webp";
import dance2 from "@/assets/clay-dog-dance-2.webp";
import dance3 from "@/assets/clay-dog-dance-3.webp";
import dance4 from "@/assets/clay-dog-dance-4.webp";

const DANCE_FRAMES = [dance1, dance2, dance3, dance4];
const CHEER_MESSAGES = [
  "So proud of you! 🎉",
  "You did it! 🌟",
  "Look at you go! 💃",
  "What an album today! 💿",
  "Rest now — you earned it 🌙",
];

interface Props {
  onClose: () => void;
}

type Phase = "loading" | "empty" | "stepping" | "reflect" | "finished";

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

const MOOD_OPTIONS: Array<{ key: string; emoji: string; label: string }> = [
  { key: "amazing", emoji: "🤩", label: "Too good" },
  { key: "proud", emoji: "🥹", label: "Proud" },
  { key: "satisfied", emoji: "😌", label: "Satisfied" },
  { key: "relieved", emoji: "😮‍💨", label: "Relieved" },
  { key: "good", emoji: "😊", label: "Feeling good" },
  { key: "okay", emoji: "😐", label: "Okay" },
  { key: "accomplished", emoji: "💪", label: "Accomplished" },
  { key: "tired", emoji: "🥱", label: "Tired" },
  { key: "sleepy", emoji: "😴", label: "Sleepy" },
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
  const [phase, setPhase] = useState<Phase>("loading");
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [alreadyRecorded, setAlreadyRecorded] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [stepKey, setStepKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [prevStreak, setPrevStreak] = useState(0);
  const [giftOpen, setGiftOpen] = useState(false);
  const [mood, setMood] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");
  const savedRef = useRef(false);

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
      const list = (bData ?? []) as Block[];
      setBlocks(list);
      setPrevStreak((yData as { streak?: number } | null)?.streak ?? 0);
      const pending = list.filter((b) => b.status === "pending");
      setPendingIds(pending.map((b) => b.id));
      setAlreadyRecorded(list.length - pending.length);
      if (list.length === 0) setPhase("empty");
      else if (pending.length === 0) setPhase("reflect");
      else setPhase("stepping");
    })();
    return () => { cancelled = true; };
  }, [targetDate]);

  const pendingBlocks = useMemo(
    () => (blocks ?? []).filter((b) => pendingIds.includes(b.id)),
    [blocks, pendingIds],
  );
  const total = pendingBlocks.length;
  const current = phase === "stepping" && stepIdx < total ? pendingBlocks[stepIdx] : null;

  async function pick(status: BlockStatus) {
    if (!current) return;
    const id = current.id;
    setBlocks((prev) => prev?.map((b) => (b.id === id ? { ...b, status } : b)) ?? prev);
    supabase
      .from("blocks")
      .update({ status })
      .eq("id", id)
      .then(({ error }) => { if (error) console.error("[EveningReview] status save failed", error); });
    if (stepIdx + 1 < total) {
      setStepIdx((i) => i + 1);
      setStepKey((k) => k + 1);
    } else {
      setTimeout(() => setPhase("reflect"), 250);
    }
  }

  const stats = useMemo(() => {
    const list = blocks ?? [];
    const xp = list.reduce((s, b) => s + xpFor(b.status, b.xp), 0);
    const pct = completionPct(list);
    const doneCount = list.filter((b) => b.status === "done").length;
    const streak = pct >= 40 ? prevStreak + 1 : 0;
    const note = summaryNoteFor(doneCount, targetDate);
    return { xp, pct, doneCount, streak, note };
  }, [blocks, prevStreak]);

  useEffect(() => {
    if (phase !== "finished" || savedRef.current) return;
    savedRef.current = true;
    setSaving(true);
    celebrateAlbumRelease();
    (async () => {
      const { error } = await supabase.from("days" as never).upsert({
        date: targetDate,
        released: true,
        xp_total: stats.xp,
        completion_pct: stats.pct,
        streak: stats.streak,
        note: stats.note,
        mood,
        reflection: reflection.trim() || null,
      } as never, { onConflict: "user_id,date" } as never);
      if (error) console.error("[EveningReview] day upsert failed", error);
      qc.invalidateQueries({ queryKey: ["streak"] });
      qc.invalidateQueries({ queryKey: ["days"] });
      qc.invalidateQueries({ queryKey: ["blocks", targetDate] });
      setSaving(false);
    })();
  }, [phase, stats, targetDate, qc, mood, reflection]);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-[color:var(--color-magic)]/40 backdrop-blur-md overflow-y-auto">
      {phase === "finished" && <Petals />}
      <div className="relative flex w-full max-w-lg flex-col p-4 sm:p-6">
        <button
          onClick={onClose}
          aria-label="Close evening review"
          className="absolute right-4 top-4 z-50 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/80 text-lg text-[color:var(--color-magic)] shadow-md transition hover:scale-105 active:scale-95"
        >
          ✕
        </button>

        {phase === "loading" && (
          <div className="mt-24 rounded-[28px] bg-white/85 p-8 text-center shadow-[var(--shadow-soft)]">
            <div className="text-4xl animate-float-slow inline-block">🌙</div>
            <p className="mt-3 text-[color:var(--color-muted-foreground)]">
              Gathering tonight's album…
            </p>
          </div>
        )}

        {phase === "empty" && (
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
        )}

        {phase === "stepping" && current && (
          <StepScreen
            current={current}
            stepIdx={stepIdx}
            total={total}
            stepKey={stepKey}
            alreadyRecorded={alreadyRecorded}
            onPick={pick}
          />
        )}

        {phase === "reflect" && (
          <ReflectScreen
            alreadyRecorded={alreadyRecorded}
            pendingCount={total}
            mood={mood}
            setMood={setMood}
            reflection={reflection}
            setReflection={setReflection}
            onContinue={() => setPhase("finished")}
          />
        )}

        {phase === "finished" && (
          <Celebration
            blocks={blocks ?? []}
            stats={stats}
            mood={mood}
            reflection={reflection}
            saving={saving}
            onGift={() => setGiftOpen(true)}
            onClose={onClose}
          />
        )}
      </div>
      {giftOpen && <ManifestationCard onClose={() => setGiftOpen(false)} />}
    </div>
  );
}

function AlreadyRecordedPill({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <div className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-[color:var(--color-magic)] shadow-sm">
      <span>already recorded: {count} {count === 1 ? "track" : "tracks"}</span>
      <span aria-hidden>✓</span>
    </div>
  );
}

function StepScreen({
  current,
  stepIdx,
  total,
  stepKey,
  alreadyRecorded,
  onPick,
}: {
  current: Block;
  stepIdx: number;
  total: number;
  stepKey: number;
  alreadyRecorded: number;
  onPick: (s: BlockStatus) => void;
}) {
  return (
    <div className="mt-12 flex flex-1 flex-col">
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
        Track {stepIdx + 1} of {total} still pending
      </div>
      <div className="text-center">
        <AlreadyRecordedPill count={alreadyRecorded} />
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
        Only stepping through what's still pending 🌙
      </p>
    </div>
  );
}

function ReflectScreen({
  alreadyRecorded,
  pendingCount,
  mood,
  setMood,
  reflection,
  setReflection,
  onContinue,
}: {
  alreadyRecorded: number;
  pendingCount: number;
  mood: string | null;
  setMood: (m: string) => void;
  reflection: string;
  setReflection: (v: string) => void;
  onContinue: () => void;
}) {
  const skippedAll = pendingCount === 0 && alreadyRecorded > 0;
  return (
    <div className="mt-16 rounded-[28px] border border-white/70 bg-white/95 p-7 text-center shadow-[0_30px_60px_-20px_rgba(120,80,200,0.55)] animate-hero-in">
      <div className="text-4xl">🌷</div>
      <h2 className="mt-3 text-2xl font-bold text-[color:var(--color-magic)]">
        A gentle reflection
      </h2>
      <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
        {skippedAll
          ? "All tracks already recorded — just how are you feeling?"
          : "Before we release the album — how are you feeling?"}
      </p>
      <AlreadyRecordedPill count={alreadyRecorded} />

      <div className="mt-5 text-left">
        <div className="text-[11px] font-bold uppercase tracking-widest text-[color:var(--color-magic)]/70">
          Mood
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {MOOD_OPTIONS.map((m) => {
            const active = mood === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMood(m.key)}
                aria-pressed={active}
                aria-label={m.label}
                className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 text-[11px] font-bold leading-tight transition active:scale-95 ${
                  active
                    ? "border-[color:var(--color-blush-deep)] bg-gradient-to-br from-[color:var(--color-blush)] to-[color:var(--color-lilac)] text-[color:var(--color-magic)] shadow-md scale-[1.03]"
                    : "border-white/60 bg-white/80 text-[color:var(--color-muted-foreground)] hover:scale-[1.02]"
                }`}
              >
                <span className="text-2xl leading-none">{m.emoji}</span>
                <span className="text-center">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 text-left">
        <label
          htmlFor="reflection-input"
          className="text-[11px] font-bold uppercase tracking-widest text-[color:var(--color-magic)]/70"
        >
          Anything you're proud of today? <span className="normal-case font-normal text-[color:var(--color-muted-foreground)]">(optional)</span>
        </label>
        <input
          id="reflection-input"
          type="text"
          value={reflection}
          onChange={(e) => setReflection(e.target.value.slice(0, 140))}
          placeholder="One small win…"
          className="mt-2 w-full rounded-2xl border border-white/70 bg-white px-4 py-3 text-sm text-[color:var(--color-foreground)] shadow-inner placeholder:text-[color:var(--color-muted-foreground)]/70 focus:border-[color:var(--color-blush-deep)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-blush-deep)]/30"
          maxLength={140}
        />
      </div>

      <button
        onClick={onContinue}
        disabled={!mood}
        className="mt-6 min-h-[48px] w-full rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Release the album ✨
      </button>
      <p className="mt-3 text-[11px] text-[color:var(--color-muted-foreground)]">
        Saved warmly to tonight's report.
      </p>
    </div>
  );
}

function moodEmoji(key: string | null) {
  return MOOD_OPTIONS.find((m) => m.key === key)?.emoji ?? "🌙";
}
function moodLabel(key: string | null) {
  return MOOD_OPTIONS.find((m) => m.key === key)?.label ?? "";
}

function Celebration({
  blocks,
  stats,
  mood,
  reflection,
  saving,
  onGift,
  onClose,
}: {
  blocks: Block[];
  stats: { xp: number; pct: number; doneCount: number; streak: number; note: string };
  mood: string | null;
  reflection: string;
  saving: boolean;
  onGift: () => void;
  onClose: () => void;
}) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  useEffect(() => {
    const f = setInterval(() => setFrameIdx((i) => (i + 1) % DANCE_FRAMES.length), 700);
    const m = setInterval(() => setMsgIdx((i) => (i + 1) % CHEER_MESSAGES.length), 2200);
    return () => { clearInterval(f); clearInterval(m); };
  }, []);

  const finished = useMemo(
    () => blocks.filter((b) => b.status === "done"),
    [blocks],
  );
  const bossFinished = useMemo(
    () => finished.find((b) => /boss/i.test(b.title)),
    [finished],
  );
  const flowerGlyphs = ["🌸", "🌷", "🌼", "🌺", "🌻", "💮", "❁"];

  return (
    <div className="relative z-30 mt-16 mb-8 rounded-[28px] border border-white/70 bg-white/95 p-7 text-center shadow-[0_30px_60px_-20px_rgba(120,80,200,0.55)] animate-hero-in">
      {/* 1. Dancing dog + title + rotating cheer */}
      <div className="relative mx-auto h-44 w-44">
        {DANCE_FRAMES.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            aria-hidden={i !== frameIdx}
            width={176}
            height={176}
            className={`absolute inset-0 h-44 w-44 animate-dog-dance drop-shadow-[0_12px_24px_rgba(180,150,220,0.45)] transition-opacity duration-200 ${i === frameIdx ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <span className="sr-only">Dancing celebration puppy</span>
        <span aria-hidden className="absolute -right-2 top-2 text-2xl animate-twinkle">✨</span>
        <span aria-hidden className="absolute -left-1 top-6 text-xl animate-twinkle" style={{ animationDelay: "0.6s" }}>🌸</span>
        <span aria-hidden className="absolute right-4 bottom-0 text-lg animate-twinkle" style={{ animationDelay: "1.1s" }}>🎉</span>
        <span aria-hidden className="absolute -left-4 bottom-6 text-lg animate-twinkle" style={{ animationDelay: "1.6s" }}>💫</span>
      </div>
      <h2 className="mt-2 text-3xl font-bold text-[color:var(--color-magic)]">
        💿 Album Released!
      </h2>
      <p
        key={msgIdx}
        aria-live="polite"
        className="mt-1 text-sm font-semibold text-[color:var(--color-blush-deep)] animate-hero-in"
      >
        {CHEER_MESSAGES[msgIdx]}
      </p>

      {/* 2. Finished tracks */}
      <div className="mt-7 rounded-2xl border border-white/70 bg-gradient-to-br from-[color:var(--color-lilac)]/40 to-[color:var(--color-blush)]/40 p-4 text-left shadow-inner">
        <div className="text-center text-sm font-bold text-[color:var(--color-magic)]">
          🌸 Look what you finished today
        </div>
        {finished.length === 0 ? (
          <p className="mt-3 text-center text-xs font-warm-serif text-[color:var(--color-foreground)]">
            Every small step still counts — you're blooming in your own rhythm 🌱
          </p>
        ) : (
          <>
            <ul className="mt-3 space-y-1.5">
              {finished.map((b, i) => (
                <li
                  key={b.id}
                  className="flex items-center gap-2 rounded-xl bg-white/85 px-3 py-2 text-sm text-[color:var(--color-foreground)] shadow-sm animate-hero-in"
                  style={{ animationDelay: `${i * 120}ms`, animationFillMode: "backwards" }}
                >
                  <span className="text-emerald-500" aria-hidden>✅</span>
                  <span className="text-lg leading-none" aria-hidden>{b.emoji}</span>
                  <span className="font-semibold">{b.title}</span>
                </li>
              ))}
            </ul>
            <div
              className="mt-3 flex flex-wrap justify-center gap-1 text-xl"
              aria-label={`${finished.length} flowers bloomed`}
            >
              {finished.map((_, i) => (
                <span
                  key={i}
                  className="inline-block animate-hero-in"
                  style={{ animationDelay: `${400 + i * 150}ms`, animationFillMode: "backwards" }}
                >
                  {flowerGlyphs[i % flowerGlyphs.length]}
                </span>
              ))}
            </div>
            <p className="mt-3 text-center font-warm-serif text-[14px] leading-snug text-[color:var(--color-foreground)]">
              That's {finished.length} {finished.length === 1 ? "track" : "tracks"} bloomed today — and the more you honor this, the more it grows 🌱
            </p>
            {bossFinished && (
              <p className="mt-2 text-center text-sm font-bold text-[color:var(--color-magic)]">
                🏆 You beat today's boss: {bossFinished.title}
              </p>
            )}
          </>
        )}
      </div>

      {/* 3. Stats */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        <Stat label="XP" value={`✨ ${stats.xp}`} bg="linear-gradient(135deg,#fff2c2,#ffd88a)" />
        <Stat label="Complete" value={`${stats.pct}%`} bg="linear-gradient(135deg,#e9e3ff,#c9b8ff)" />
        <Stat label="Streak" value={`🌸 ${stats.streak}`} bg="linear-gradient(135deg,#ffe3f1,#ff9dc6)" />
      </div>

      {/* 4. Reflection */}
      {(mood || reflection.trim()) && (
        <div className="mt-5 rounded-2xl border border-white/70 bg-gradient-to-br from-[color:var(--color-blush)]/60 to-[color:var(--color-lilac)]/60 p-4 text-left shadow-inner">
          <div className="text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-magic)]/70">
            Tonight's reflection
          </div>
          {mood && (
            <div className="mt-1 flex items-center gap-2 text-sm text-[color:var(--color-magic)]">
              <span className="text-xl leading-none">{moodEmoji(mood)}</span>
              <span className="font-semibold">{moodLabel(mood)}</span>
            </div>
          )}
          {reflection.trim() && (
            <p className="mt-2 font-warm-serif text-[15px] leading-snug text-[color:var(--color-foreground)]">
              “{reflection.trim()}”
            </p>
          )}
        </div>
      )}

      {/* 5. Warm proud-of-you note */}
      <p className="mt-5 font-warm-serif text-[17px] leading-[1.55] text-[color:var(--color-foreground)]">
        {stats.note}
      </p>

      {/* 6. Gift + Rest well */}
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
