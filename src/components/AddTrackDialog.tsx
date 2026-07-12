import { useState } from "react";
import { PASTEL_COLORS } from "@/lib/studio-bloom";

const EMOJI_OPTIONS = ["🌸", "🌼", "🌷", "🌻", "🍄", "🦋", "🐇", "☕", "📚", "🎨", "💌", "🎧", "🧘", "💻", "🏃", "🍰", "🌙", "🌈"];

export interface NewTrack {
  title: string;
  emoji: string;
  color: string;
  start_time: string;
  end_time: string;
  music_url: string;
}

export function AddTrackDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (t: NewTrack) => Promise<void> | void;
}) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🌸");
  const [color, setColor] = useState("lilac");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [musicUrl, setMusicUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const reset = () => {
    setTitle("");
    setEmoji("🌸");
    setColor("lilac");
    setStart("");
    setEnd("");
    setMusicUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await onSubmit({ title: title.trim(), emoji, color, start_time: start, end_time: end, music_url: musicUrl.trim() });
    setSubmitting(false);
    reset();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[color:var(--color-magic)]/20 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[28px] border border-white/70 bg-white/95 p-6 shadow-[0_30px_60px_-20px_rgba(180,150,220,0.6)] animate-float-medium"
        style={{ animation: "none" }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[color:var(--color-magic)]">
            ＋ New track 🌷
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[color:var(--color-lilac)] px-3 py-1 text-sm hover:scale-105 transition"
          >
            ✕
          </button>
        </div>

        <label className="block">
          <span className="text-sm font-semibold text-[color:var(--color-magic)]">Title</span>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Morning tea & journaling"
            className="mt-1 w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/40 bg-white/80 px-4 py-2.5 text-base outline-none focus:border-[color:var(--color-blush-deep)] focus:ring-2 focus:ring-[color:var(--color-blush-deep)]/30"
          />
        </label>

        <div className="mt-4">
          <span className="text-sm font-semibold text-[color:var(--color-magic)]">Emoji</span>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {EMOJI_OPTIONS.map((e) => (
              <button
                type="button"
                key={e}
                onClick={() => setEmoji(e)}
                className={`h-9 w-9 rounded-xl text-xl transition hover:scale-110 ${
                  emoji === e
                    ? "bg-[color:var(--color-blush)] shadow-md ring-2 ring-[color:var(--color-blush-deep)]"
                    : "bg-[color:var(--color-lilac)]/60"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <span className="text-sm font-semibold text-[color:var(--color-magic)]">Color</span>
          <div className="mt-1 flex flex-wrap gap-2">
            {PASTEL_COLORS.map((c) => (
              <button
                type="button"
                key={c.key}
                onClick={() => setColor(c.key)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:scale-105 ${
                  color === c.key ? "ring-2 ring-offset-2 ring-[color:var(--color-blush-deep)]" : ""
                }`}
                style={{ backgroundColor: c.hex }}
              >
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: c.ring }}
                />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-semibold text-[color:var(--color-magic)]">Start</span>
            <input
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/40 bg-white/80 px-3 py-2 outline-none focus:border-[color:var(--color-blush-deep)]"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-[color:var(--color-magic)]">End</span>
            <input
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/40 bg-white/80 px-3 py-2 outline-none focus:border-[color:var(--color-blush-deep)]"
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="text-sm font-semibold text-[color:var(--color-magic)]">
            Music URL <span className="font-normal text-[color:var(--color-muted-foreground)]">(optional)</span>
          </span>
          <input
            value={musicUrl}
            onChange={(e) => setMusicUrl(e.target.value)}
            placeholder="https://open.spotify.com/..."
            className="mt-1 w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/40 bg-white/80 px-4 py-2.5 outline-none focus:border-[color:var(--color-blush-deep)]"
          />
        </label>

        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] px-6 py-3 text-base font-bold text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-50"
        >
          ✨ Add to today's album
        </button>
      </form>
    </div>
  );
}
