import confetti from "canvas-confetti";

export const PASTEL_COLORS = [
  "#ffc4dc", // blush
  "#c9b8ff", // lilac
  "#ffd88a", // gold
  "#d6f5e3", // mint
  "#fff2c2", // cream
  "#ffb3d1", // pink
];

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** Small pastel burst for a completed track. */
export function celebrateTrackDone(origin?: { x: number; y: number }) {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 55,
    spread: 70,
    startVelocity: 32,
    scalar: 0.9,
    ticks: 160,
    colors: PASTEL_COLORS,
    origin: origin ?? { x: 0.5, y: 0.55 },
    disableForReducedMotion: true,
  });
}

/** Bigger, multi-stage burst for album release. */
export function celebrateAlbumRelease() {
  if (prefersReducedMotion()) return;
  const colors = PASTEL_COLORS;
  confetti({ particleCount: 110, spread: 90, origin: { y: 0.35 }, colors, disableForReducedMotion: true });
  setTimeout(
    () =>
      confetti({
        particleCount: 70,
        spread: 130,
        angle: 60,
        origin: { x: 0, y: 0.5 },
        colors,
        disableForReducedMotion: true,
      }),
    220,
  );
  setTimeout(
    () =>
      confetti({
        particleCount: 70,
        spread: 130,
        angle: 120,
        origin: { x: 1, y: 0.5 },
        colors,
        disableForReducedMotion: true,
      }),
    380,
  );
  setTimeout(
    () =>
      confetti({
        particleCount: 80,
        spread: 100,
        startVelocity: 45,
        origin: { y: 0.4 },
        colors,
        disableForReducedMotion: true,
      }),
    600,
  );
}

/** Tiny sparkle burst — used with the welcome pop-up. */
export function sparkleBurst() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 30,
    spread: 60,
    startVelocity: 22,
    scalar: 0.7,
    ticks: 120,
    gravity: 0.6,
    colors: PASTEL_COLORS,
    origin: { y: 0.25 },
    disableForReducedMotion: true,
  });
}
