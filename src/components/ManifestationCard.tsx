import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ClayGift } from "@/components/ClayGift";


export interface Affirmation {
  id: string;
  text: string;
  emoji: string;
  category: string;
}

const RIBBONS = [
  "🎁 The universe sent you a gift",
  "✨ It's coming to you now",
];

function pickRibbon() {
  return RIBBONS[Math.floor(Math.random() * RIBBONS.length)];
}

function pickRandom(list: Affirmation[], notId?: string): Affirmation | null {
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const pool = notId ? list.filter((a) => a.id !== notId) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

function Particles() {
  const parts = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        left: `${8 + Math.random() * 84}%`,
        top: `${20 + Math.random() * 70}%`,
        drift: `${-20 + Math.random() * 40}px`,
        delay: `${Math.random() * 2.5}s`,
        size: 8 + Math.random() * 10,
        glyph: ["✦", "✧", "✨", "·"][i % 4],
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
      {parts.map((p, i) => (
        <span
          key={i}
          className="absolute animate-float-particle text-[color:var(--color-blush-deep)]/70"
          style={{
            left: p.left,
            top: p.top,
            fontSize: p.size,
            animationDelay: p.delay,
            // @ts-expect-error CSS var
            "--drift": p.drift,
          }}
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}

function SparkleBurst({ triggerKey }: { triggerKey: number }) {
  const rays = 10;
  return (
    <div
      key={triggerKey}
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-[110px] -translate-x-1/2 -translate-y-1/2"
      style={{ width: 220, height: 220 }}
    >
      {Array.from({ length: rays }).map((_, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 animate-sparkle-burst text-2xl"
          style={{
            transform: `translate(-50%, -50%) rotate(${(i / rays) * 360}deg) translateY(-70px)`,
            color: i % 2 === 0 ? "#ff9dc6" : "#c9b8ff",
            animationDelay: `${i * 30}ms`,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

function WandReveal({ triggerKey }: { triggerKey: number }) {
  const glitter = useMemo(
    () =>
      Array.from({ length: 22 }).map(() => ({
        left: `${5 + Math.random() * 90}%`,
        delay: `${Math.random() * 500}ms`,
        size: 8 + Math.random() * 10,
        color: ["#ffd88a", "#ffb6d5", "#c9b8ff", "#ffe3f1", "#fff2c2"][
          Math.floor(Math.random() * 5)
        ],
        glyph: ["✦", "✧", "✨", "·", "❋"][Math.floor(Math.random() * 5)],
      })),
    [triggerKey],
  );
  return (
    <div
      key={triggerKey}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[22px]"
    >
      {/* shimmer settle wash */}
      <div
        className="absolute inset-0 animate-shimmer-settle"
        style={{
          background:
            "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.75) 0%, rgba(255,214,235,0.35) 40%, transparent 70%)",
        }}
      />
      {/* wand */}
      <div
        className="absolute left-0 top-0 h-full w-full animate-wand-sweep"
        style={{ transformOrigin: "50% 50%" }}
      >
        <svg
          viewBox="0 0 120 120"
          className="absolute left-[10%] top-[10%] h-24 w-24 drop-shadow-[0_4px_10px_rgba(255,214,150,0.7)]"
        >
          <defs>
            <linearGradient id="wand-stick" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#c9b8ff" />
              <stop offset="100%" stopColor="#fff7ef" />
            </linearGradient>
            <radialGradient id="wand-star" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#ffd88a" />
              <stop offset="100%" stopColor="#ffb6d5" />
            </radialGradient>
          </defs>
          <rect
            x="55"
            y="30"
            width="6"
            height="70"
            rx="3"
            fill="url(#wand-stick)"
            transform="rotate(35 58 65)"
          />
          <path
            d="M30 30 L36 18 L42 30 L54 24 L46 36 L58 42 L46 48 L54 60 L42 54 L36 66 L30 54 L18 60 L26 48 L14 42 L26 36 L18 24 Z"
            fill="url(#wand-star)"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        </svg>
      </div>
      {/* glitter fall */}
      {glitter.map((g, i) => (
        <span
          key={i}
          className="absolute top-0 animate-glitter-fall"
          style={{
            left: g.left,
            fontSize: g.size,
            color: g.color,
            animationDelay: g.delay,
            textShadow: "0 0 6px rgba(255,255,255,0.7)",
          }}
        >
          {g.glyph}
        </span>
      ))}
    </div>
  );
}

function IdleFairy() {
  // A soft, hovering fairy in the top-right of the card with a tiny sparkling wand.
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute right-4 top-14 z-10 animate-float-slow"
      style={{ width: 68, height: 68 }}
    >
      <span className="absolute inset-0 flex items-center justify-center text-[42px] drop-shadow-[0_4px_10px_rgba(255,180,220,0.6)]">
        🧚‍♀️
      </span>
      {/* wand tip sparkles */}
      <span className="absolute -bottom-1 -left-2 animate-twinkle text-[14px] text-[color:var(--color-butter)]" style={{ textShadow: "0 0 6px rgba(255,240,180,0.9)" }}>✦</span>
      <span className="absolute -bottom-3 left-2 animate-twinkle text-[10px] text-[color:var(--color-blush-deep)]" style={{ animationDelay: "0.6s" }}>✧</span>
      <span className="absolute bottom-1 -left-4 animate-twinkle text-[9px] text-[color:var(--color-lilac-deep)]" style={{ animationDelay: "1.1s" }}>·</span>
    </div>
  );
}

export function ManifestationCard({ onClose }: { onClose: () => void }) {
  const [affirmations, setAffirmations] = useState<Affirmation[]>([]);
  const [current, setCurrent] = useState<Affirmation | null>(null);
  const [ribbon, setRibbon] = useState<string>(RIBBONS[0]);
  const [burstKey, setBurstKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [receiving, setReceiving] = useState(false);
  const prevId = useRef<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("affirmations" as never)
        .select("id, text, emoji, category");
      if (cancelled) return;
      if (!error && data) {
        const list = data as unknown as Affirmation[];
        setAffirmations(list);
        const first = pickRandom(list);
        setCurrent(first);
        setRibbon(pickRibbon());
        prevId.current = first?.id;
        setBurstKey((k) => k + 1);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);


  function another() {
    const next = pickRandom(affirmations, prevId.current ?? current?.id);
    if (next) {
      setCurrent(next);
      prevId.current = next.id;
      setRibbon(pickRibbon());
      setBurstKey((k) => k + 1);
    }
  }

  function receive() {
    if (receiving) return;
    setReceiving(true);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Let the slow wand + glitter breathe, then close with a warm feeling.
    window.setTimeout(onClose, reduced ? 700 : 2900);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--color-magic)]/25 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="A gift from the universe"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm animate-gift-in rounded-[24px] p-[2px]"
        style={{
          background: "linear-gradient(135deg, #ff9dc6 0%, #ffd9c2 40%, #c9b8ff 100%)",
          boxShadow: "0 30px 70px -18px rgba(255, 157, 198, 0.55), 0 0 40px rgba(201, 184, 255, 0.35)",
        }}
      >
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[color:var(--color-cream)] via-white to-[color:var(--color-blush)] px-6 pb-7 pt-6">
          <Particles />
          <SparkleBurst triggerKey={burstKey} />
          {!receiving && <IdleFairy />}
          {receiving && <WandReveal triggerKey={burstKey} />}

          {/* Close */}
          <button
            onClick={onClose}
            aria-label="Close gift"
            className="absolute right-3 top-3 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/70 text-[color:var(--color-magic)] shadow-sm transition hover:scale-105 active:scale-95"
          >
            ✕
          </button>

          {/* Ribbon */}
          <div className="relative z-10 mx-auto flex w-fit items-center justify-center">
            <span
              className="rounded-full bg-gradient-to-r from-[color:var(--color-blush-deep)] via-[color:var(--color-lilac-deep)] to-[color:var(--color-peach)] px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white shadow-md"
            >
              {ribbon}
            </span>
          </div>

          {/* Clay gift icon */}
          <div className="relative z-10 mt-5 flex justify-center">
            <div
              className="flex h-32 w-32 items-center justify-center rounded-full bg-white/80 shadow-[0_10px_30px_-10px_rgba(180,150,220,0.6)] animate-float-slow"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #ffe3f1 60%, #e9e3ff 100%)",
              }}
            >
              {current?.emoji && current.emoji !== "🎁" ? (
                <span
                  aria-hidden
                  className="text-[76px] leading-none drop-shadow-[0_4px_10px_rgba(255,157,198,0.5)]"
                  style={{ filter: "saturate(1.1)" }}
                >
                  {current.emoji}
                </span>
              ) : (
                <ClayGift size={104} />
              )}
            </div>
          </div>


          {/* Affirmation text */}
          <div
            aria-live="polite"
            className="relative z-10 mt-6 min-h-[96px] px-2 text-center"
          >
            {loading ? (
              <p className="font-warm-serif text-base italic text-[color:var(--color-muted-foreground)]">
                ✨ The universe is choosing your gift…
              </p>
            ) : current ? (
              <p
                key={current.id}
                className="font-warm-serif text-[19px] leading-[1.55] text-[color:var(--color-foreground)] animate-hero-in"
              >
                {current.text}
              </p>
            ) : (
              <p className="font-warm-serif text-base italic text-[color:var(--color-muted-foreground)]">
                Your gift is on its way. Try again soon.
              </p>
            )}
            {current && (
              <div className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-blush-deep)]/80">
                · {current.category} ·
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="relative z-10 mt-6 flex flex-col gap-2">
            <button
              onClick={receive}
              disabled={loading || !current || receiving}
              aria-label="Receive this gift from the universe"
              className="min-h-[48px] w-full rounded-full bg-gradient-to-r from-[color:var(--color-blush-deep)] via-[color:var(--color-peach)] to-[color:var(--color-lilac-deep)] px-6 py-3 text-sm font-bold text-white shadow-[0_16px_40px_-12px_rgba(255,157,198,0.7)] transition hover:scale-[1.02] active:scale-95 disabled:opacity-70"
            >
              {receiving ? "✨ Receiving…" : "I receive it 🌸"}
            </button>
            <button
              onClick={another}
              disabled={loading || affirmations.length === 0 || receiving}
              aria-label="Draw another gift from the universe"
              className="min-h-[44px] w-full rounded-full bg-white/70 px-6 py-2.5 text-sm font-bold text-[color:var(--color-magic)] shadow-sm transition hover:scale-[1.02] active:scale-95 disabled:opacity-60"
            >
              ✨ Another gift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


export function GiftCallout({ onClick }: { onClick: () => void }) {
  return (
    <div className="mt-8 flex justify-center sm:mt-10">
      <button
        onClick={onClick}
        aria-label="Open your gift from the universe"
        className="group relative w-full max-w-md overflow-hidden rounded-[24px] p-[2px] animate-shimmer-pulse focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--color-lilac-deep)]/60"
        style={{
          background:
            "linear-gradient(135deg, #ff9dc6 0%, #ffd88a 45%, #c9b8ff 100%)",
        }}
      >
        <div
          className="relative flex min-h-[112px] items-center gap-4 rounded-[22px] px-5 py-4 text-left sm:px-6 sm:py-5"
          style={{
            background:
              "linear-gradient(135deg, #fff7ef 0%, #ffe3f1 55%, #e9e3ff 100%)",
          }}
        >
          {/* shimmer sweep */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 animate-shimmer-sweep"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)",
            }}
          />
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/80 shadow-[0_10px_24px_-10px_rgba(255,157,198,0.7)] sm:h-20 sm:w-20">
            <ClayGift size={64} className="animate-float-slow" />
          </div>
          <div className="relative flex-1">
            <div className="text-[15px] font-bold leading-snug text-[color:var(--color-magic)] sm:text-base">
              🎁 Open your gift from the universe ✨
            </div>
            <div className="mt-1 font-warm-serif text-[13px] italic leading-snug text-[color:var(--color-muted-foreground)] sm:text-sm">
              a little message is waiting for you
            </div>
          </div>
          <span
            aria-hidden
            className="relative text-[color:var(--color-blush-deep)] transition group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </button>
    </div>
  );
}

export function GiftFloatingButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open a gift from the universe"
      className="fixed bottom-5 left-5 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/80 text-lg shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] backdrop-blur transition hover:scale-110 active:scale-95 animate-float-medium sm:bottom-6 sm:left-6"
    >
      <ClayGift size={28} />
      <span
        aria-hidden
        className="absolute -right-0.5 -top-0.5 animate-twinkle text-[10px] text-[color:var(--color-butter)]"
      >
        ✨
      </span>
    </button>
  );
}
