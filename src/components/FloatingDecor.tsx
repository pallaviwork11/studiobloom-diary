import { useEffect, useState, type CSSProperties } from "react";
import flower from "@/assets/clay-flower.png";
import sparkle from "@/assets/clay-sparkle.png";
import fairy1 from "@/assets/clay-fairy-1.png";
import fairy2 from "@/assets/clay-fairy-2.png";

type Item = {
  src: string;
  anim: string;
  size: number;
  style: CSSProperties;
  opacity?: number;
};

// Clay decorations kept to the far corners so the central column stays calm.
const decorItems: Item[] = [
  { src: flower,  anim: "animate-float-slow",   size: 72, style: { top: "3%",   left: "3%"  }, opacity: 0.85 },
  { src: sparkle, anim: "animate-float-medium", size: 52, style: { top: "6%",   right: "4%", animationDelay: "0.6s" }, opacity: 0.8 },
  { src: fairy1,  anim: "animate-float-slow",   size: 84, style: { bottom: "8%", left: "3%", animationDelay: "1.2s" }, opacity: 0.9 },
  { src: fairy2,  anim: "animate-float-medium", size: 78, style: { top: "42%", right: "2%", animationDelay: "0.9s" }, opacity: 0.85 },
  { src: flower,  anim: "animate-float-slow",   size: 46, style: { bottom: "18%", right: "5%", animationDelay: "1.8s" }, opacity: 0.7 },
  { src: sparkle, anim: "animate-float-medium", size: 38, style: { top: "36%", left: "2%", animationDelay: "0.3s" }, opacity: 0.7 },
];

export function FloatingDecor() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVis = () => setPaused(document.visibilityState === "hidden");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div
      aria-hidden
      data-paused={paused ? "true" : "false"}
      className="decor-layer pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {decorItems.map((d, i) => (
        <img
          key={i}
          src={d.src}
          alt=""
          loading="lazy"
          width={d.size}
          height={d.size}
          className={`absolute ${d.anim} select-none`}
          style={{
            ...d.style,
            width: d.size,
            height: d.size,
            opacity: d.opacity ?? 0.8,
            willChange: "transform",
            filter: "drop-shadow(0 8px 16px rgba(180,150,220,0.25))",
          }}
        />
      ))}
    </div>
  );
}
