// Subtle corner-only decorations — kept far from the central content column.
const decorItems = [
  { emoji: "🌸", top: "4%", left: "4%", anim: "animate-float-slow", size: "text-3xl", delay: "0s" },
  { emoji: "✨", top: "6%", right: "5%", anim: "animate-float-medium", size: "text-2xl", delay: "0.6s" },
  { emoji: "🌼", bottom: "6%", left: "5%", anim: "animate-float-slow", size: "text-3xl", delay: "1.2s" },
  { emoji: "💫", bottom: "10%", right: "6%", anim: "animate-float-medium", size: "text-2xl", delay: "0.9s" },
];

export function FloatingDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {decorItems.map((d, i) => (
        <span
          key={i}
          className={`absolute ${d.anim} ${d.size} opacity-40 select-none`}
          style={{
            top: d.top,
            left: d.left,
            right: d.right,
            bottom: d.bottom,
            animationDelay: d.delay,
          }}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
