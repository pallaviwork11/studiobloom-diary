import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "bloom.ambient.on";

/**
 * Floating speaker toggle for a soft, warm generative ambient loop.
 * Audio always requires a tap (browsers block audio until a user gesture),
 * so the visual on/off state always reflects whether audio is *actually*
 * playing — never a stale "saved intent" flag.
 */
export function AmbientSound() {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const engineRef = useRef<{ stop: () => Promise<void> } | null>(null);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      if (on) {
        if (engineRef.current) {
          await engineRef.current.stop();
          engineRef.current = null;
        }
        setOn(false);
        try { localStorage.setItem(STORAGE_KEY, "off"); } catch { /* ignore */ }
      } else {
        const engine = await startAmbient();
        engineRef.current = engine;
        setOn(true);
        try { localStorage.setItem(STORAGE_KEY, "on"); } catch { /* ignore */ }
      }
    } catch (err) {
      console.error("[AmbientSound] toggle failed", err);
      // Make sure UI reflects the failure — don't leave a fake "on" state.
      if (engineRef.current) {
        try { await engineRef.current.stop(); } catch { /* ignore */ }
        engineRef.current = null;
      }
      setOn(false);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  const label = on ? "Mute ambient sound" : "Play soft ambient sound";
  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      title={label}
      disabled={busy}
      className={`fixed bottom-20 left-5 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border text-lg shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] backdrop-blur transition hover:scale-110 active:scale-95 sm:bottom-24 sm:left-6 ${
        on
          ? "border-[color:var(--color-blush-deep)]/70 bg-gradient-to-br from-[color:var(--color-blush)] to-[color:var(--color-lilac)] text-[color:var(--color-magic)] ring-2 ring-[color:var(--color-blush-deep)]/60"
          : "border-white/70 bg-white/85 text-[color:var(--color-muted-foreground)]"
      } ${busy ? "opacity-70" : ""}`}
    >
      <span aria-hidden className="text-xl leading-none">
        {busy ? "…" : on ? "🔊" : "🔈"}
      </span>
      {on && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: "0 0 22px 4px rgba(255,196,220,0.55)",
            animation: "glowPulse 4s ease-in-out infinite",
          }}
        />
      )}
    </button>
  );
}

// ----- Tone.js engine (lazy) --------------------------------------------

async function startAmbient(): Promise<{ stop: () => Promise<void> }> {
  const Tone = await import("tone");
  // Both calls needed on some browsers: Tone.start() creates/attaches the
  // context on the user gesture; resume() defensively unblocks it.
  await Tone.start();
  const ctx = Tone.getContext();
  try {
    // rawContext.resume() is a no-op if already running.
    await ctx.rawContext.resume();
  } catch {
    /* ignore */
  }

  const master = new Tone.Gain(0).toDestination();

  // Cozy low-pass keeps everything soft.
  const filter = new Tone.Filter(2600, "lowpass").connect(master);
  filter.Q.value = 0.4;

  // Warm, sunlit reverb.
  const reverb = new Tone.Reverb({ decay: 6, wet: 0.42, preDelay: 0.04 });
  await reverb.generate();
  reverb.connect(filter);

  const chorus = new Tone.Chorus({ frequency: 0.3, depth: 0.5, wet: 0.3 }).connect(reverb);
  chorus.start();

  // Warm sine pad — the bed of the track.
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 3, decay: 1.5, sustain: 0.9, release: 6 },
  }).connect(chorus);
  pad.volume.value = -12;

  // Airy triangle harmonics layered above the pad.
  const airy = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 3.5, decay: 1.5, sustain: 0.7, release: 7 },
  }).connect(chorus);
  airy.volume.value = -20;

  // Music-box / bell pluck — bright but soft.
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.01,
    modulationIndex: 6,
    oscillator: { type: "sine" },
    modulation: { type: "sine" },
    envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.6 },
    modulationEnvelope: { attack: 0.01, decay: 0.4, sustain: 0, release: 0.4 },
  }).connect(chorus);
  bell.volume.value = -16;

  // Hopeful C major I–V–vi–IV progression (C – G – Am – F).
  const chords: string[][] = [
    ["C3", "E4", "G4", "C5"],
    ["G2", "D4", "G4", "B4"],
    ["A2", "E4", "A4", "C5"],
    ["F2", "C4", "F4", "A4"],
  ];
  const melodyNotes = ["C5", "D5", "E5", "G5", "A5", "C6", "E6"];

  const transport = Tone.getTransport();
  transport.bpm.value = 62;

  let step = 0;
  const chordLoop = new Tone.Loop((time) => {
    const chord = chords[step % chords.length];
    pad.triggerAttackRelease(chord, "2m", time, 0.5);
    const top = chord[chord.length - 1];
    airy.triggerAttackRelease(top, "2m", time + 0.02, 0.3);
    step += 1;
  }, "2m").start(0);

  const bellLoop = new Tone.Loop((time) => {
    if (Math.random() < 0.7) {
      const n = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      bell.triggerAttackRelease(n, "4n", time + Math.random() * 0.3, 0.5);
    }
    if (Math.random() < 0.25) {
      const n2 = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      bell.triggerAttackRelease(n2, "8n", time + 0.55 + Math.random() * 0.25, 0.35);
    }
  }, "2n").start("1m");

  // Trigger the first chord immediately (no dead air while waiting for the loop).
  const firstChord = chords[0];
  pad.triggerAttackRelease(firstChord, "2m", Tone.now(), 0.5);
  airy.triggerAttackRelease(firstChord[firstChord.length - 1], "2m", Tone.now() + 0.02, 0.3);

  // Gentle fade-in — no pops. Slightly higher target so it's actually audible.
  master.gain.rampTo(0.28, 2.5);

  transport.start("+0.05");

  return {
    stop: async () => {
      try {
        master.gain.rampTo(0, 0.8);
        await new Promise((r) => setTimeout(r, 850));
        transport.stop();
        transport.cancel();
        chordLoop.dispose();
        bellLoop.dispose();
        pad.dispose();
        airy.dispose();
        bell.dispose();
        chorus.dispose();
        reverb.dispose();
        filter.dispose();
        master.dispose();
      } catch (err) {
        console.warn("[AmbientSound] stop error", err);
      }
    },
  };
}
