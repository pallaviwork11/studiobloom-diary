import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "bloom.ambient.on";

/**
 * Floating 🔊 toggle that plays a very soft, slow generative pad loop
 * via Tone.js. Lazy-loads Tone on first tap (respects autoplay policy)
 * and remembers the on/off choice.
 */
export function AmbientSound() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const engineRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const startingRef = useRef(false);

  // Remember previous choice (do NOT autoplay — start requires a tap).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "on") setOn(true); // reflect saved intent visually; start on tap
    } catch {
      /* ignore */
    }
  }, []);

  async function toggle() {
    if (startingRef.current) return;
    if (on && engineRef.current) {
      await engineRef.current.stop();
      engineRef.current = null;
      setOn(false);
      try { localStorage.setItem(STORAGE_KEY, "off"); } catch { /* ignore */ }
      return;
    }
    startingRef.current = true;
    try {
      const engine = await startAmbient();
      engineRef.current = engine;
      setOn(true);
      setReady(true);
      try { localStorage.setItem(STORAGE_KEY, "on"); } catch { /* ignore */ }
    } catch (err) {
      console.warn("[AmbientSound] failed to start", err);
    } finally {
      startingRef.current = false;
    }
  }

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Mute ambient sound" : "Play soft ambient sound"}
      title={on ? "Mute ambient sound" : "Play soft ambient sound"}
      className={`fixed bottom-20 left-5 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/70 bg-white/85 text-lg shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] backdrop-blur transition hover:scale-110 active:scale-95 sm:bottom-24 sm:left-6 ${
        on ? "ring-2 ring-[color:var(--color-blush-deep)]/60" : ""
      }`}
    >
      <span aria-hidden className="text-xl leading-none">
        {on ? "🔊" : "🔈"}
      </span>
      {on && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: "0 0 22px 4px rgba(255,196,220,0.55)",
            animation: ready ? "glowPulse 4s ease-in-out infinite" : undefined,
          }}
        />
      )}
    </button>
  );
}

// ----- Tone.js engine (lazy) --------------------------------------------

async function startAmbient(): Promise<{ stop: () => Promise<void> }> {
  const Tone = await import("tone");
  await Tone.start(); // must be from a user gesture

  const master = new Tone.Gain(0.14).toDestination();

  // Gentle low-pass to remove any harsh top-end.
  const filter = new Tone.Filter(1400, "lowpass").connect(master);
  filter.Q.value = 0.6;

  // Long, slow reverb pad.
  const reverb = new Tone.Reverb({ decay: 8, wet: 0.55, preDelay: 0.05 });
  await reverb.generate();
  reverb.connect(filter);

  const chorus = new Tone.Chorus({ frequency: 0.4, depth: 0.6, wet: 0.35 }).connect(reverb);
  chorus.start();

  // Soft sine + triangle pad — no harsh transients.
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 3.5, decay: 1.2, sustain: 0.9, release: 6 },
  }).connect(chorus);
  pad.volume.value = -14;

  // Airy triangle layer, quieter.
  const airy = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 4, decay: 1.5, sustain: 0.8, release: 8 },
  }).connect(chorus);
  airy.volume.value = -22;

  // A calm progression in A minor pentatonic-ish territory.
  const chords: string[][] = [
    ["A3", "C4", "E4", "G4"],
    ["F3", "A3", "C4", "E4"],
    ["G3", "B3", "D4", "F4"],
    ["E3", "G3", "B3", "D4"],
  ];
  const highNotes = ["E5", "G5", "A5", "C6", "D5"];

  Tone.Transport.bpm.value = 54;

  let step = 0;
  const chordLoop = new Tone.Loop((time) => {
    const chord = chords[step % chords.length];
    pad.triggerAttackRelease(chord, "2m", time, 0.55);
    step += 1;
  }, "2m").start(0);

  // Occasional sparkle — sparse, low volume.
  const sparkleLoop = new Tone.Loop((time) => {
    if (Math.random() < 0.55) {
      const n = highNotes[Math.floor(Math.random() * highNotes.length)];
      airy.triggerAttackRelease(n, "1n", time + Math.random() * 0.4, 0.35);
    }
  }, "1m").start("2m");

  // Fade in the master gently to avoid any pop.
  master.gain.value = 0;
  master.gain.rampTo(0.14, 2.5);

  Tone.Transport.start("+0.05");

  return {
    stop: async () => {
      try {
        master.gain.rampTo(0, 0.8);
        await new Promise((r) => setTimeout(r, 850));
        Tone.Transport.stop();
        Tone.Transport.cancel();
        chordLoop.dispose();
        sparkleLoop.dispose();
        pad.dispose();
        airy.dispose();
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
