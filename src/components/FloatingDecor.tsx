const decorItems = [
  { emoji: "🌸", top: "8%", left: "6%", anim: "animate-float-slow", size: "text-4xl", delay: "0s" },
  { emoji: "✨", top: "18%", left: "88%", anim: "animate-float-medium", size: "text-3xl", delay: "0.6s" },
  { emoji: "🌷", top: "42%", left: "3%", anim: "animate-float-medium", size: "text-3xl", delay: "1.2s" },
  { emoji: "⭐", top: "58%", left: "92%", anim: "animate-float-slow", size: "text-2xl", delay: "0.3s" },
  { emoji: "🌼", top: "76%", left: "8%", anim: "animate-float-slow", size: "text-4xl", delay: "1.5s" },
  { emoji: "💫", top: "88%", left: "82%", anim: "animate-float-medium", size: "text-3xl", delay: "0.9s" },
  { emoji: "🌺", top: "30%", left: "50%", anim: "animate-float-slow", size: "text-2xl", delay: "2s" },
];

export function FloatingDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {decorItems.map((d, i) => (
        <span
          key={i}
          className={`absolute ${d.anim} ${d.size} opacity-60 select-none`}
          style={{ top: d.top, left: d.left, animationDelay: d.delay }}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}
