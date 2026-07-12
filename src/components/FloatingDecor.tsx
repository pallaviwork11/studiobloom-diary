import type { CSSProperties } from "react";

// Subtle corner-only decorations — kept far from the central content column.
const decorItems: { emoji: string; anim: string; size: string; style: CSSProperties }[] = [
  { emoji: "🌸", anim: "animate-float-slow", size: "text-3xl", style: { top: "4%", left: "4%" } },
  { emoji: "✨", anim: "animate-float-medium", size: "text-2xl", style: { top: "6%", right: "5%", animationDelay: "0.6s" } },
  { emoji: "🌼", anim: "animate-float-slow", size: "text-3xl", style: { bottom: "6%", left: "5%", animationDelay: "1.2s" } },
  { emoji: "💫", anim: "animate-float-medium", size: "text-2xl", style: { bottom: "12%", right: "6%", animationDelay: "0.9s" } },
];

export function FloatingDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {decorItems.map((d, i) => (
        <span
          key={i}
          className={`absolute ${d.anim} ${d.size} opacity-40 select-none`}
          style={d.style}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
