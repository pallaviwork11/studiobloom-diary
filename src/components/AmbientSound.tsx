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

  const master = new Tone.Gain(0).toDestination();

  // Gentle low-pass keeps everything cozy and soft.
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
  pad.volume.value = -15;

  // Airy triangle harmonics layered above the pad.
  const airy = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 3.5, decay: 1.5, sustain: 0.7, release: 7 },
  }).connect(chorus);
  airy.volume.value = -24;

  // Music-box / bell pluck — bright but soft (fast attack, quick decay, no sustain).
  const bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.01,
    modulationIndex: 6,
    oscillator: { type: "sine" },
    modulation: { type: "sine" },
    envelope: { attack: 0.005, decay: 1.6, sustain: 0, release: 1.6 },
    modulationEnvelope: { attack: 0.01, decay: 0.4, sustain: 0, release: 0.4 },
  }).connect(chorus);
  bell.volume.value = -20;

  // Hopeful C major I–V–vi–IV progression (C – G – Am – F).
  const chords: string[][] = [
    ["C3", "E4", "G4", "C5"], // C  (I)
    ["G2", "D4", "G4", "B4"], // G  (V)
    ["A2", "E4", "A4", "C5"], // Am (vi)
    ["F2", "C4", "F4", "A4"], // F  (IV)
  ];
  // Melody drawn from C major pentatonic — always consonant, never moody.
  const melodyNotes = ["C5", "D5", "E5", "G5", "A5", "C6", "E6"];

  Tone.Transport.bpm.value = 62;

  let step = 0;
  const chordLoop = new Tone.Loop((time) => {
    const chord = chords[step % chords.length];
    pad.triggerAttackRelease(chord, "2m", time, 0.5);
    // A quieter octave-up shimmer on the top voice.
    const top = chord[chord.length - 1];
    airy.triggerAttackRelease(top, "2m", time + 0.02, 0.3);
    step += 1;
  }, "2m").start(0);

  // Sparse music-box plucks — gentle, uplifting sparkles.
  const bellLoop = new Tone.Loop((time) => {
    if (Math.random() < 0.7) {
      const n = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      bell.triggerAttackRelease(n, "4n", time + Math.random() * 0.3, 0.5);
    }
    // Occasional two-note twinkle for whimsy.
    if (Math.random() < 0.25) {
      const n2 = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      bell.triggerAttackRelease(n2, "8n", time + 0.55 + Math.random() * 0.25, 0.35);
    }
  }, "2n").start("1m");

  // Gentle fade-in — no pops.
  master.gain.rampTo(0.16, 3);

  Tone.Transport.start("+0.05");

  return {
    stop: async () => {
      try {
        master.gain.rampTo(0, 1);
        await new Promise((r) => setTimeout(r, 1050));
        Tone.Transport.stop();
        Tone.Transport.cancel();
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
